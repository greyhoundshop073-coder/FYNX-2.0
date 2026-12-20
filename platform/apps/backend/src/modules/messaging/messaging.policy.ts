import { DomainError } from '../../platform/errors/domain-error';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new DomainError('VALIDATION_FAILED', 'A request body object is required.');
  }
  return value as Record<string, unknown>;
}

function parseUuid(value: unknown, field: string): string {
  if (typeof value !== 'string' || !UUID.test(value)) {
    throw new DomainError('VALIDATION_FAILED', field + ' must be a valid identifier.');
  }
  return value.toLowerCase();
}

function parseBody(value: unknown): string {
  if (typeof value !== 'string') throw new DomainError('VALIDATION_FAILED', 'Message text is required.');
  const body = value.trim();
  if (!body || body.length > 4000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(body)) {
    throw new DomainError('VALIDATION_FAILED', 'Message text must be between 1 and 4,000 safe characters.');
  }
  return body;
}

export interface StartDirectConversationInput {
  readonly recipientUserId: string;
  readonly body: string;
  readonly clientMessageId: string;
}

export interface SendMessageInput {
  readonly body: string;
  readonly clientMessageId: string;
}

export function parseStartDirectConversationInput(input: unknown): StartDirectConversationInput {
  const value = asRecord(input);
  if (Object.keys(value).some((key) => !['recipientUserId', 'body', 'clientMessageId'].includes(key))) {
    throw new DomainError('VALIDATION_FAILED', 'Conversation request contains unsupported fields.');
  }
  return Object.freeze({
    recipientUserId: parseUuid(value.recipientUserId, 'recipientUserId'),
    body: parseBody(value.body),
    clientMessageId: parseUuid(value.clientMessageId, 'clientMessageId'),
  });
}

export function parseSendMessageInput(input: unknown): SendMessageInput {
  const value = asRecord(input);
  if (Object.keys(value).some((key) => !['body', 'clientMessageId'].includes(key))) {
    throw new DomainError('VALIDATION_FAILED', 'Message request contains unsupported fields.');
  }
  return Object.freeze({
    body: parseBody(value.body),
    clientMessageId: parseUuid(value.clientMessageId, 'clientMessageId'),
  });
}
