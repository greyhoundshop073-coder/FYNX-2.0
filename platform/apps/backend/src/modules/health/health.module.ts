import { Module } from '@nestjs/common';
import { PlatformModule } from '../../platform/platform.module';
import { HealthController } from './health.controller';
import { MetricsController } from './metrics.controller';

@Module({
  imports: [PlatformModule],
  controllers: [HealthController, MetricsController],
})
export class HealthModule {}
