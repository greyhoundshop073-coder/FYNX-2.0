import { Module } from '@nestjs/common';
import { HealthModule } from './modules/health/health.module';
import { SystemModule } from './modules/system/system.module';
import { PlatformModule } from './platform/platform.module';

/**
 * Composition root. Adding a product module here is the only place a module
 * becomes reachable — module boundaries stay enforceable because nothing else
 * wires providers across modules.
 */
@Module({
  imports: [PlatformModule, HealthModule, SystemModule],
})
export class AppModule {}
