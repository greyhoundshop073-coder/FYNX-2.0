export type PostResponse = {
  postId: string;
  authorId: string;
  body: string;
  mediaAssetIds: string[];
  status: "published";
  synthetic: true;
};

export type NotificationTargetResponse = {
  notificationId: string;
  target: {
    type: string;
    id: string;
    route: string;
  };
  synthetic: true;
};

export class SocialApiError extends Error {
  readonly status: number;
  readonly requestId?: string;

  constructor(message: string, status: number, requestId?: string) {
    super(message);
    this.name = "SocialApiError";
    this.status = status;
    this.requestId = requestId;
  }
}

function apiUrl(baseUrl: string, path: string): string {
  const trimmed = baseUrl.trim().replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new SocialApiError("Enter a valid HTTP or HTTPS API address.", 0);
  }
  return `${trimmed}${path}`;
}

async function request<T>(
  baseUrl: string,
  token: string,
  path: string,
  method: "GET" | "POST",
  body?: unknown,
  idempotencyKey?: string,
): Promise<T> {
  const sessionToken = token.trim();
  if (!sessionToken) throw new SocialApiError("Enter the synthetic POC session token.", 0);

  let response: Response;
  try {
    response = await fetch(apiUrl(baseUrl, path), {
      method,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${sessionToken}`,
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new SocialApiError("Could not reach the POC API. Check the server address and network.", 0);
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
        ? `Request rejected: ${nested.reason}`
        : `Social API request failed (HTTP ${response.status}).`;
    throw new SocialApiError(message, response.status, requestId);
  }
  if (!payload || typeof payload !== "object") {
    throw new SocialApiError("The POC API returned an invalid response.", response.status, requestId);
  }
  return payload as T;
}

export function publishPost(
  baseUrl: string,
  token: string,
  idempotencyKey: string,
  body: string,
): Promise<PostResponse> {
  return request<PostResponse>(
    baseUrl,
    token,
    "/poc/posts",
    "POST",
    { body },
    idempotencyKey,
  );
}

export function readPost(baseUrl: string, token: string, postId: string): Promise<PostResponse> {
  return request<PostResponse>(baseUrl, token, `/poc/posts/${encodeURIComponent(postId)}`, "GET");
}

export function resolveNotificationTarget(
  baseUrl: string,
  token: string,
  notificationId: string,
): Promise<NotificationTargetResponse> {
  return request<NotificationTargetResponse>(
    baseUrl,
    token,
    `/poc/notifications/${encodeURIComponent(notificationId)}/target`,
    "GET",
  );
}
