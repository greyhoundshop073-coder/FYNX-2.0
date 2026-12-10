import { Module } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { EnvService } from '../env';

/**
 * Only the platform owns a pg Pool. Domain modules receive a TxContext from the
 * UnitOfWork and never construct connections themselves.
 */
@Module({
  providers: [EnvService, DatabaseService],
  exports: [EnvService, DatabaseService],
})
export class DatabaseModule {}
