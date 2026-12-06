import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class PostgresPoolService implements OnModuleDestroy {
  readonly pool: Pool;

  constructor() {
    const connectionString = process.env.DATABASE_URL;
    this.pool = new Pool(connectionString ? { connectionString, max: 16 } : { max: 4 });
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}
