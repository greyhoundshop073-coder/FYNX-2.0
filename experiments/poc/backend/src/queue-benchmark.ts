import PgBoss from "pg-boss";
import { Queue, Worker } from "bullmq";
import IORedis from "ioredis";

const REQUIRED_ENV = ["POC_MODE", "DATABASE_URL", "REDIS_URL"] as const;
const JOB_COUNT = Number(process.env.POC_QUEUE_JOB_COUNT ?? 250);
const CONCURRENCY = Number(process.env.POC_QUEUE_CONCURRENCY ?? 8);
const TIMEOUT_MS = 90_000;

type Measurement = {
  adapter: string;
  jobs: number;
  concurrency: number;
  enqueueMs: number;
  endToEndMs: number;
  throughputJobsPerSecond: number;
  latencyMs: { p50: number; p95: number; max: number };
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function percentile(samples: number[], fraction: number): number {
  if (samples.length === 0) return 0;
  const ordered = [...samples].sort((a, b) => a - b);
  return ordered[Math.min(ordered.length - 1, Math.ceil(fraction * ordered.length) - 1)];
}

function result(adapter: string, startedAt: number, enqueueFinishedAt: number, finishedAt: number, latencies: number[]): Measurement {
  const elapsed = Math.max(1, finishedAt - startedAt);
  return {
    adapter,
    jobs: JOB_COUNT,
    concurrency: CONCURRENCY,
    enqueueMs: enqueueFinishedAt - startedAt,
    endToEndMs: elapsed,
    throughputJobsPerSecond: Number((JOB_COUNT / (elapsed / 1000)).toFixed(2)),
    latencyMs: {
      p50: Number(percentile(latencies, 0.50).toFixed(2)),
      p95: Number(percentile(latencies, 0.95).toFixed(2)),
      max: Number(Math.max(...latencies).toFixed(2)),
    },
  };
}

async function waitForCount(getCount: () => number, expected: number, label: string): Promise<void> {
  const deadline = Date.now() + TIMEOUT_MS;
  while (getCount() < expected) {
    if (Date.now() > deadline) {
      throw new Error(`${label} timed out: completed ${getCount()} / ${expected}`);
    }
    await sleep(25);
  }
}

async function benchmarkPgBoss(connectionString: string, runId: string): Promise<Measurement> {
  const boss = new PgBoss(connectionString);
  const queueName = `fynx_poc_pg_${runId}`;
  const latencies: number[] = [];
  let completed = 0;

  await boss.start();
  try {
    await boss.createQueue(queueName);
    // pg-boss 10.3.2 has no concurrency option on work(); each work() call
    // registers one polling worker. Eight workers keep this comparable to
    // BullMQ's Worker(concurrency: 8). The pinned version requires >=0.5s polling.
    for (let workerIndex = 0; workerIndex < CONCURRENCY; workerIndex += 1) {
      await boss.work(queueName, { batchSize: 1, pollingIntervalSeconds: 0.5 }, async (jobs: any[]) => {
        for (const job of jobs) {
          latencies.push(Math.max(0, Date.now() - Number(job?.data?.enqueuedAt ?? Date.now())));
        }
        completed += jobs.length;
      });
    }

    const startedAt = Date.now();
    for (let index = 0; index < JOB_COUNT; index += 1) {
      await boss.send(queueName, { id: index, enqueuedAt: Date.now() });
    }
    const enqueueFinishedAt = Date.now();
    await waitForCount(() => completed, JOB_COUNT, "pg-boss");
    const finishedAt = Date.now();
    return result("PostgreSQL + pg-boss", startedAt, enqueueFinishedAt, finishedAt, latencies);
  } finally {
    await boss.stop({ graceful: true, timeout: 10_000 });
  }
}

async function benchmarkBullMq(redisUrl: string, runId: string): Promise<Measurement> {
  const queueName = `fynx-poc-bullmq-${runId}`;
  const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });
  const workerConnection = connection.duplicate();
  const queue = new Queue(queueName, { connection });
  const latencies: number[] = [];
  let completed = 0;
  const worker = new Worker(
    queueName,
    async (job) => {
      latencies.push(Math.max(0, Date.now() - Number(job.data.enqueuedAt ?? Date.now())));
      completed += 1;
    },
    { connection: workerConnection, concurrency: CONCURRENCY },
  );

  try {
    await queue.waitUntilReady();
    await worker.waitUntilReady();
    const startedAt = Date.now();
    for (let index = 0; index < JOB_COUNT; index += 1) {
      await queue.add("poc-contract-job", { id: index, enqueuedAt: Date.now() }, {
        jobId: `job-${index}`,
        attempts: 1,
        removeOnComplete: false,
        removeOnFail: false,
      });
    }
    const enqueueFinishedAt = Date.now();
    await waitForCount(() => completed, JOB_COUNT, "BullMQ");
    const finishedAt = Date.now();
    return result("Redis + BullMQ", startedAt, enqueueFinishedAt, finishedAt, latencies);
  } finally {
    await worker.close();
    await queue.obliterate({ force: true });
    await queue.close();
    await workerConnection.quit();
    await connection.quit();
  }
}

async function main(): Promise<void> {
  const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
  if (process.env.POC_MODE !== "true" || missing.length > 0) {
    throw new Error(`Refusing queue benchmark outside isolated POC. POC_MODE=true and ${REQUIRED_ENV.join(", ")} are required; missing: ${missing.join(", ") || "POC_MODE=true"}`);
  }
  if (!Number.isInteger(JOB_COUNT) || JOB_COUNT < 1 || !Number.isInteger(CONCURRENCY) || CONCURRENCY < 1) {
    throw new Error("POC_QUEUE_JOB_COUNT and POC_QUEUE_CONCURRENCY must be positive integers");
  }

  const runId = `${process.pid}_${Date.now()}`;
  const pg = await benchmarkPgBoss(process.env.DATABASE_URL!, runId);
  const redis = await benchmarkBullMq(process.env.REDIS_URL!, runId);
  process.stdout.write(`${JSON.stringify({
    benchmark: "FYNX DEC-025 queue throughput smoke comparison",
    note: "Synthetic no-op jobs, one run per adapter, same job count/concurrency. This is an initial throughput/latency comparison, not a durability, retry, outage-recovery, or production capacity test.",
    results: [pg, redis],
  }, null, 2)}\n`);
}

main().catch((error: unknown) => {
  process.stderr.write(`Queue benchmark failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
  process.exitCode = 1;
});
