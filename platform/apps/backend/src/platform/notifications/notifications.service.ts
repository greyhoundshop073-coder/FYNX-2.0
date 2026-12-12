import { Inject, Injectable } from '@nestjs/common';
import { DomainError } from '../errors/domain-error';
import {
  NOTIFICATION_PROVIDER, type NotificationDispatchResult, type NotificationMessage, type NotificationProvider,
} from './notification-provider';
@Injectable()
export class NotificationsService {
  constructor(@Inject(NOTIFICATION_PROVIDER) private readonly provider: NotificationProvider) {}
  isPushConfigured(): boolean { return this.provider.isConfigured(); }
  async dispatch(message: NotificationMessage): Promise<NotificationDispatchResult> {
    if (!message.userId || !message.notificationId || !message.idempotencyKey.trim()) {
      throw new DomainError('VALIDATION_FAILED', 'A notification recipient, ID and idempotency key are required.');
    }
    return this.provider.dispatch(message);
  }
}
