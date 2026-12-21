import { Module } from '@nestjs/common';
import { HealthModule } from './modules/health/health.module';
import { IdentityModule } from './modules/identity/identity.module';
import { MediaModule } from './modules/media/media.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { SystemModule } from './modules/system/system.module';
import { ProfilesModule } from './modules/profiles/profiles.module';
import { ContentModule } from './modules/content/content.module';
import { MessagingModule } from './modules/messaging/messaging.module';
import { MarketplaceModule } from './modules/marketplace/marketplace.module';
import { PlatformModule } from './platform/platform.module';
/** Composition root for the modular monolith. */
@Module({ imports: [PlatformModule, HealthModule, SystemModule, IdentityModule, ProfilesModule, MediaModule, NotificationsModule, ContentModule, MessagingModule, MarketplaceModule] })
export class AppModule {}
