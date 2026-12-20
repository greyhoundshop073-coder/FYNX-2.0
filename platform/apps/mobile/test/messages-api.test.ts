import { describe, expect, it, vi } from 'vitest';
import {
  listMessageConversations,
  listConversationMessages,
  startDirectConversation,
  sendConversationMessage,
  MessagingApiError,
} from '../src/api/messages';

const token = 'a'.repeat(48);
const conversationId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const userId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const messageId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

function response(status: number, data: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify({
      data,
      meta: { apiVersion: '1', requestId: 'test-request' },
    }),
  } as Response;
}

describe('messaging mobile API', () => {
  it('loads a typed conversation inbox with the bearer token', async () => {
    const fetchImpl = vi.fn(async () => response(200, {
      items: [{
        id: conversationId,
        kind: 'direct',
        peer: {
          userId,
          username: 'member_two',
          displayName: 'Member Two',
          accountType: 'personal',
          avatarMediaId: null,
        },
        requestState: 'accepted',
        lastMessage: null,
        unreadCount: 0,
        updatedAt: '2026-12-20T12:00:00.000Z',
      }],
      nextCursor: null,
    }));
    const page = await listMessageConversations(token, {}, { baseUrl: 'https://api.fynxdi.com/api/v1', fetchImpl });
    expect(page.items).toHaveLength(1);
    expect(page.items[0]?.peer.username).toBe('member_two');
    expect(fetchImpl).toHaveBeenCalledWith(
      'https://api.fynxdi.com/api/v1/messages/conversations?limit=30',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({ authorization: 'Bearer ' + token }),
      }),
    );
  });

  it('loads conversation history and sends a retry-safe message identifier', async () => {
    const historyFetch = vi.fn(async () => response(200, {
      items: [{
        id: messageId,
        conversationId,
        senderUserId: userId,
        kind: 'text',
        body: 'Hello',
        createdAt: '2026-12-20T12:00:00.000Z',
      }],
      nextCursor: null,
    }));
    const history = await listConversationMessages(token, conversationId, {}, {
      baseUrl: 'https://api.fynxdi.com/api/v1',
      fetchImpl: historyFetch,
    });
    expect(history.items[0]?.body).toBe('Hello');

    const sendFetch = vi.fn(async () => response(201, {
      conversationId,
      requestState: 'accepted',
      message: {
        id: messageId,
        conversationId,
        senderUserId: userId,
        kind: 'text',
        body: 'Hello',
        createdAt: '2026-12-20T12:00:00.000Z',
      },
    }));
    const result = await sendConversationMessage(token, conversationId, {
      body: 'Hello',
      clientMessageId: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
    }, { baseUrl: 'https://api.fynxdi.com/api/v1', fetchImpl: sendFetch });
    expect(result.message.id).toBe(messageId);
    expect(sendFetch).toHaveBeenCalledTimes(1);
  });

  it('creates a direct message request with an explicit recipient and stable client id', async () => {
    const fetchImpl = vi.fn(async () => response(201, {
      conversationId,
      requestState: 'outgoing',
      message: {
        id: messageId,
        conversationId,
        senderUserId: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
        kind: 'text',
        body: 'Hello',
        createdAt: '2026-12-20T12:00:00.000Z',
      },
    }));
    const result = await startDirectConversation(token, {
      recipientUserId: userId,
      body: 'Hello',
      clientMessageId: 'ffffffff-ffff-4fff-8fff-ffffffffffff',
    }, { baseUrl: 'https://api.fynxdi.com/api/v1', fetchImpl });
    expect(result.requestState).toBe('outgoing');
  });

  it('rejects incomplete conversation data rather than rendering a fake inbox', async () => {
    const fetchImpl = vi.fn(async () => response(200, { items: [{ id: 'not-a-conversation' }], nextCursor: null }));
    await expect(listMessageConversations(token, {}, { fetchImpl }))
      .rejects.toBeInstanceOf(MessagingApiError);
  });
});
