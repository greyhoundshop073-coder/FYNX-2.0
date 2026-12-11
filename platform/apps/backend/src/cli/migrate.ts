import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DatabaseService } from '../platform/database/database.service';

/**
 * Explicit migration command. Applying migrations on API startup is deliberately
 * not done: with more than one replica that races, and a failed migration should
 * be an operator decision rather than a crash loop.
 */
async function main(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
  const database = app.get(DatabaseService);
  try {
    const report = await database.migrate();
    console.log(
      `Applied ${report.applied.length} migration(s): ${report.applied.join(', ') || 'none'}`,
    );
    console.log(`Skipped ${report.skipped.length} already-applied migration(s)`);
  } finally {
    await app.close();
  }
}

main().catch((error: unknown) => {
  console.error('Migration failed:', error instanceof Error ? error.message : String(error));
  process.exit(1);
});
