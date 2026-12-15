export const API_VERSION = '1';

export interface SuccessEnvelope<T> {
  readonly data: T;
  readonly meta: {
    readonly requestId: string;
    readonly apiVersion: string;
  };
}

export interface ErrorEnvelope {
  readonly error: {
    readonly code: string;
    readonly message: string;
    readonly requestId: string;
    readonly details?: Record<string, unknown>;
  };
}
