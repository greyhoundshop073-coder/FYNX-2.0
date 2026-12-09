export type ConversationMessage = {
  id: string | number;
  conversationId: string;
  senderId: string;
  body: string;
  contextProductId?: string | null;
  createdAt?: string;
};

export type SendMessageResponse = {
  message: ConversationMessage;
  duplicate: boolean;
};

export type ReadMessagesResponse = {
  messages: ConversationMessage[];
};

export class MessagingApiError extends Error {
  readonly status: number;
  readonly requestId?: string;

  constructor(message: string, status: number, requestId?: string) {
    super(message);
    this.name = "MessagingApiError";
    this.status = status;
    this.requestId = requestId;
  }
}

function apiUrl(baseUrl: string, path: string): string {
  const trimmed = baseUrl.trim().replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new MessagingApiError("Enter a valid HTTP or HTTPS API address.", 0);
  }
  return `${trimmed}${path}`;
}

async function request<T>(
  baseUrl: string,
  token: string,
  path: string,
  method: "GET" | "POST",
  body?: unknown,
): Promise<T> {
  const sessionToken = token.trim();
  if (!sessionToken) throw new MessagingApiError("Enter the synthetic POC session token.", 0);

  let response: Response;
  try {
    response = await fetch(apiUrl(baseUrl, path), {
      method,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${sessionToken}`,
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new MessagingApiError("Could not reach the POC messaging API. Check the server address and network.", 0);
  }

  const requestId = response.headers.get("x-request-id") ?? undefined;
  const payload: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    const root = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
    const nested = root.error && typeof root.error === "object"
      ? root.error as Record<string, unknown>
      : root;
    const message = typeof nested.message === "string"
      ? nested.message
      : typeof nested.reason === "string"
        ? `Messaging request rejected: ${nested.reason}`
        : `Messaging API request failed (HTTP ${response.status}).`;
    throw new MessagingApiError(message, response.status, requestId);
  }
  if (!payload || typeof payload !== "object") {
    throw new MessagingApiError("The POC messaging API returned an invalid response.", response.status, requestId);
  }
  return payload as T;
}

export function sendConversationMessage(
  baseUrl: string,
  token: string,
  conversationId: string,
  idempotencyKey: string,
  body: string,
  contextProductId?: string,
): Promise<SendMessageResponse> {
  return request<SendMessageResponse>(
    baseUrl,
    token,
    `/poc/conversations/${encodeURIComponent(conversationId)}/messages`,
    "POST",
    {
      idempotencyKey,
      body,
      ...(contextProductId ? { contextProductId } : {}),
    },
  );
}

export function readConversationMessages(
  baseUrl: string,
  token: string,
  conversationId: string,
  afterId = 0,
  limit = 100,
): Promise<ReadMessagesResponse> {
  const query = `?afterId=${encodeURIComponent(String(afterId))}&limit=${encodeURIComponent(String(limit))}`;
  return request<ReadMessagesResponse>(
    baseUrl,
    token,
    `/poc/conversations/${encodeURIComponent(conversationId)}/messages${query}`,
    "GET",
  );
}
