import type { Request } from 'express';

export interface AuthenticatedIdentity {
  readonly id: string;
  readonly email: string;
  readonly role: 'member' | 'support' | 'admin';
  readonly createdAt: string;
}

export interface AuthenticatedRequest extends Request {
  identity?: AuthenticatedIdentity;
  identitySessionId?: string;
}
