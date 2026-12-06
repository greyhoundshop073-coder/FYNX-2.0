import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { SessionController } from './session.controller';
import { SessionService } from './session.service';
@Module({controllers:[HealthController,SessionController],providers:[SessionService]}) export class AppModule {}
