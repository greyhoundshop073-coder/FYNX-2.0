import { Module } from '@nestjs/common';
import { PlatformModule } from '../../platform/platform.module';
import { NotificationPreferencesController } from './notification-preferences.controller';
import { NotificationPreferencesService } from './notification-preferences.service';
import { NotificationRecordsController } from './notification-records.controller';
import { NotificationRecordsService } from './notification-records.service';
@Module({
  imports: [PlatformModule],
  controllers: [NotificationPreferencesController, NotificationRecordsController],
  providers: [NotificationPreferencesService, NotificationRecordsService],
  exports: [NotificationPreferencesService, NotificationRecordsService],
})
export class NotificationsModule {}
