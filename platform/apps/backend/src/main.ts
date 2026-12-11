import 'reflect-metadata';
import { createApp, startHttpServer } from './app.factory';

async function bootstrap(): Promise<void> {
  const app = await createApp();
  const baseUrl = await startHttpServer(app);
  console.log(`FYNX API ready at ${baseUrl}`);
}

bootstrap().catch((error: unknown) => {
  console.error('Fatal startup error:', error instanceof Error ? error.message : String(error));
  process.exit(1);
});
