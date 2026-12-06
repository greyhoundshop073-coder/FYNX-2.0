import assert from 'node:assert/strict';
import PgBoss from 'pg-boss';
import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';

if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL || !process.env.REDIS_URL) {
  throw new Error('Refusing queue reliability tests outside isolated POC services');
}

const timeoutMs = 30_000;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function waitFor(predicate, label) {
  const deadline = Date.now() + timeoutMs;
  while (!predicate()) {
    if (Date.now() > deadline) throw new Error(`${label} timed out`);
    await pause(50);
  }
}

async function testPgBoss() {
  const queueName = `fynx_poc_recovery_${process.pid}_${Date.now()}`;
  const producer = new PgBoss(process.env.DATABASE_URL);
  await producer.start();
  try {
    await producer.createQueue(queueName);
    await producer.send(queueName, { task: 'recover-after-worker-restart' }, {
      retryLimit: 1,
      retryDelay: 1,
    });
  } finally {
    await producer.stop({ graceful: true, timeout: 5_000 });
  }

  // A fresh pg-boss instance starts after the job was committed with no worker
  // attached. The persisted job must be recovered and its failed attempt retried.
  const workerBoss = new PgBoss(process.env.DATABASE_URL);
  let attempts = 0;
  let completed = 0;
  await workerBoss.start();
  try {
    await workerBoss.work(queueName, { pollingIntervalSeconds: 0.5 }, async (jobs) => {
      for (const job of jobs) {
        attempts += 1;
        if (attempts === 1) throw new Error('intentional first-attempt failure');
        assert.equal(job.data.task, 'recover-after-worker-restart');
        completed += 1;
      }
    });
    await waitFor(() => completed === 1, 'pg-boss persisted job retry');
    assert.equal(attempts, 2, 'pg-boss must retry the failed job once');
    process.stdout.write('PASS pg-boss: queued job recovered by a fresh worker and retried after one intentional failure\\n');
  } finally {
    await workerBoss.stop({ graceful: true, timeout: 5_000 });
  }
}

async function testBullMq() {
  const queueName = `fynx_poc_recovery_${process.pid}_${Date.now()}`;
  const producerConnection = new IORedis(process.env.REDIS_URL, { maxRetriesPerRequest: null });
  const queue = new Queue(queueName, { connection: producerConnection });
  let worker;
  const workerConnection = producerConnection.duplicate();
  let attempts = 0;
  let completed = 0;
  try {
    await queue.add('recover-after-worker-restart', { task: 'recover-after-worker-restart' }, {
      jobId: 'durable-recovery-job',
      attempts: 2,
      backoff: { type: 'fixed', delay: 100 },
      removeOnComplete: false,
      removeOnFail: false,
    });

    worker = new Worker(queueName, async (job) => {
      attempts += 1;
      if (job.attemptsMade === 0) throw new Error('intentional first-attempt failure');
      assert.equal(job.data.task, 'recover-after-worker-restart');
      completed += 1;
    }, { connection: workerConnection, concurrency: 1 });

    await waitFor(() => completed === 1, 'BullMQ persisted job retry');
    assert.equal(attempts, 2, 'BullMQ must retry the failed job once');
    process.stdout.write('PASS BullMQ: queued job recovered by a fresh worker and retried after one intentional failure\\n');
  } finally {
    if (worker) await worker.close();
    await queue.obliterate({ force: true }).catch(() => undefined);
    await queue.close();
    await workerConnection.quit();
    await producerConnection.quit();
  }
}

try {
  await testPgBoss();
  await testBullMq();
  process.stdout.write('QUEUE_POC_RELIABILITY_RESULT=PASS\\n');
} catch (error) {
  process.stderr.write(`Queue reliability POC failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}\\n`);
  process.exitCode = 1;
}
