import { Module } from '@nestjs/common';
import { PlatformModule } from '../../platform/platform.module';
import { NotificationPreferencesController } from './notification-preferences.controller';
import { NotificationPreferencesService } from './notification-preferences.service';
import { NotificationRecordsController } from './notification-records.controller';
import { NotificationRecordsService } from './notification-records.service';
import { NotificationDeviceTokensController } from './notification-device-tokens.controller';
import { NotificationDeviceTokensService } from './notification-device-tokens.service';
@Module({
  imports: [PlatformModule],
  controllers: [NotificationPreferencesController, NotificationRecordsController, NotificationDeviceTokensController],
  providers: [NotificationPreferencesService, NotificationRecordsService, NotificationDeviceTokensService],
  exports: [NotificationPreferencesService, NotificationRecordsService, NotificationDeviceTokensService],
})
export class NotificationsModule {}
