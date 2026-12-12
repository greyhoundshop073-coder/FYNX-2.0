import { Module } from '@nestjs/common';
import { HealthModule } from './modules/health/health.module';
import { IdentityModule } from './modules/identity/identity.module';
import { MediaModule } from './modules/media/media.module';
import { SystemModule } from './modules/system/system.module';
import { PlatformModule } from './platform/platform.module';

/** Composition root for the modular monolith. */
@Module({ imports: [PlatformModule, HealthModule, SystemModule, IdentityModule, MediaModule] })
export class AppModule {}
