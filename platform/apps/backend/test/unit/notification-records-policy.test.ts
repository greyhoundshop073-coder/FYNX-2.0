import { DomainError } from '../../src/platform/errors/domain-error';
import {
  parseNotificationReadIds,
  parseNotificationRecordRequest,
} from '../../src/modules/notifications/notification-records.policy';

const recipient = '00000000-0000-4000-8000-000000000001';
const actor = '00000000-0000-4000-8000-000000000002';

describe('notification record event policy', () => {
  it('derives category and target routing from the fixed server-owned type definition', () => {
    expect(parseNotificationRecordRequest({
      recipientUserId: recipient,
      type: 'message.received',
      actorUserId: actor,
      targetId: 'conversation-123',
      dedupeKey: 'message:message-123:recipient-1',
    })).toMatchObject({
      recipientUserId: recipient,
      type: 'message.received',
      category: 'messages',
      actorUserId: actor,
      targetType: 'conversation',
      targetId: 'conversation-123',
    });
  });

  it('routes social mention, Story and community invitation notifications to their canonical targets', () => {
    expect(parseNotificationRecordRequest({
      recipientUserId: recipient,
      type: 'social.mention',
      actorUserId: actor,
      targetId: 'post-123',
      dedupeKey: 'mention:post-123:recipient-1',
    })).toMatchObject({ category: 'social', targetType: 'post' });
    expect(parseNotificationRecordRequest({
      recipientUserId: recipient,
      type: 'social.story.reply',
      actorUserId: actor,
      targetId: 'story-123',
      dedupeKey: 'story-reply:reply-123',
    })).toMatchObject({ category: 'social', targetType: 'story' });
    expect(parseNotificationRecordRequest({
      recipientUserId: recipient,
      type: 'social.group.invitation',
      actorUserId: actor,
      targetId: 'group-123',
      dedupeKey: 'group-invite:invite-123',
    })).toMatchObject({ category: 'social', targetType: 'group' });
    expect(parseNotificationRecordRequest({
      recipientUserId: recipient,
      type: 'social.group.join_request',
      actorUserId: actor,
      targetId: 'group-123',
      dedupeKey: 'group-join-request:request-123',
    })).toMatchObject({ category: 'social', targetType: 'group' });
  });

  it('rejects unsupported notification types and user-authored copy or routing overrides', () => {
    for (const input of [
      { recipientUserId: recipient, type: 'unknown.event', actorUserId: null, targetId: 'id-1', dedupeKey: 'd-1' },
      { recipientUserId: recipient, type: 'message.received', actorUserId: null, targetId: 'id-1', dedupeKey: 'd-1', body: 'private message' },
      { recipientUserId: recipient, type: 'message.received', category: 'security', actorUserId: null, targetId: 'id-1', dedupeKey: 'd-1' },
    ]) expect(() => parseNotificationRecordRequest(input)).toThrow(DomainError);
  });

  it('requires valid recipient/actor identifiers and bounded opaque values', () => {
    for (const input of [
      { recipientUserId: 'not-a-user', type: 'message.received', actorUserId: null, targetId: 'id-1', dedupeKey: 'd-1' },
      { recipientUserId: recipient, type: 'message.received', actorUserId: 'bad-actor', targetId: 'id-1', dedupeKey: 'd-1' },
      { recipientUserId: recipient, type: 'message.received', actorUserId: null, targetId: ' '.repeat(129), dedupeKey: 'd-1' },
      { recipientUserId: recipient, type: 'message.received', actorUserId: null, targetId: 'id-1', dedupeKey: 'x'.repeat(201) },
    ]) expect(() => parseNotificationRecordRequest(input)).toThrow(DomainError);
  });
});

describe('notification read API policy', () => {
  it('accepts a bounded list of UUIDs', () => {
    expect(parseNotificationReadIds({ ids: [recipient] })).toEqual([recipient]);
  });

  it('rejects empty, oversized, duplicate, malformed and caller-owned fields', () => {
    for (const input of [
      { ids: [] },
      { ids: [recipient, recipient] },
      { ids: ['not-a-uuid'] },
      { ids: [recipient], userId: actor },
      { ids: Array.from({ length: 101 }, () => recipient) },
    ]) expect(() => parseNotificationReadIds(input)).toThrow(DomainError);
  });
});
