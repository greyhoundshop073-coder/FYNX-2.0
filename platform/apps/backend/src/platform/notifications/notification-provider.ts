export interface NotificationMessage {
  readonly notificationId: string;
  readonly userId: string;
  readonly category: string;
  readonly title: string;
  readonly body: string;
  readonly data?: Readonly<Record<string, string>>;
  readonly idempotencyKey: string;
}
export type NotificationDispatchResult =
  | { readonly status: 'accepted'; readonly provider: 'firebase-fcm' }
  | { readonly status: 'disabled'; readonly reason: 'provider_not_configured' }
  | { readonly status: 'retryable_failure'; readonly reason: 'provider_unavailable' };
export interface NotificationProvider {
  isConfigured(): boolean;
  dispatch(message: NotificationMessage): Promise<NotificationDispatchResult>;
}
export const NOTIFICATION_PROVIDER = Symbol('NOTIFICATION_PROVIDER');
/** Safe default until the existing Firebase FCM project/configuration is verified. */
export class DisabledNotificationProvider implements NotificationProvider {
  isConfigured(): boolean { return false; }
  async dispatch(_message: NotificationMessage): Promise<NotificationDispatchResult> {
    return Object.freeze({ status: 'disabled', reason: 'provider_not_configured' });
  }
}
