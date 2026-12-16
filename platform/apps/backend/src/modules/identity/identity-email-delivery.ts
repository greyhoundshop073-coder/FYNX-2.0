export type IdentityEmailPurpose = 'email_verification' | 'password_recovery';

export interface IdentityEmailMessage {
  readonly to: string;
  readonly purpose: IdentityEmailPurpose;
  /** One-time action token; delivery providers must never log or persist it in plaintext. */
  readonly token: string;
  readonly expiresAt: string;
}

export interface IdentityEmailDeliveryResult {
  readonly delivered: boolean;
}

/**
 * Boundary for the approved transactional email provider.
 * Verification and recovery tokens are only minted when a configured provider
 * can actually deliver them; otherwise the workflow stays safely gated.
 */
export interface IdentityEmailDelivery {
  readonly providerId: string;
  isConfigured(): boolean;
  send(message: IdentityEmailMessage): Promise<IdentityEmailDeliveryResult>;
}

export const IDENTITY_EMAIL_DELIVERY = Symbol('IDENTITY_EMAIL_DELIVERY');

/** Safe default: no transactional email provider is verified yet. */
export class DisabledIdentityEmailDelivery implements IdentityEmailDelivery {
  readonly providerId = 'disabled';

  isConfigured(): boolean {
    return false;
  }

  async send(_message: IdentityEmailMessage): Promise<IdentityEmailDeliveryResult> {
    return Object.freeze({ delivered: false });
  }
}
