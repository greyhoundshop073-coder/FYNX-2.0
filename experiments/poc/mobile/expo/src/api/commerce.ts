export class CommerceApiError extends Error {
  readonly status: number;
  readonly requestId?: string;

  constructor(message: string, status: number, requestId?: string) {
    super(message);
    this.name = "CommerceApiError";
    this.status = status;
    this.requestId = requestId;
  }
}

function apiUrl(baseUrl: string, path: string): string {
  const trimmed = baseUrl.trim().replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new CommerceApiError("Enter a valid HTTP or HTTPS API address.", 0);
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
  if (!sessionToken) throw new CommerceApiError("Enter the synthetic POC session token.", 0);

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
    throw new CommerceApiError("Could not reach the POC API. Check the server address and network.", 0);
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
        : `POC API request failed (HTTP ${response.status}).`;
    throw new CommerceApiError(message, response.status, requestId);
  }
  if (!payload || typeof payload !== "object") {
    throw new CommerceApiError("The POC API returned an invalid response.", response.status, requestId);
  }
  return payload as T;
}

export function listActingIdentities(baseUrl: string, token: string) {
  return request<{ identities: Array<Record<string, unknown>> }>(
    baseUrl, token, "/poc/acting-identities", "GET",
  );
}

export function selectPersonalIdentity(baseUrl: string, token: string) {
  return request<Record<string, unknown>>(
    baseUrl, token, "/poc/acting-identity", "POST", { type: "personal" },
  );
}

export function selectShopIdentity(baseUrl: string, token: string, shopId: string) {
  return request<Record<string, unknown>>(
    baseUrl, token, "/poc/acting-identity", "POST", { type: "shop", shopId },
  );
}

export function readOwnerSetting(baseUrl: string, token: string, shopId: string, settingKey: string) {
  return request<Record<string, unknown>>(
    baseUrl, token,
    `/poc/shops/${encodeURIComponent(shopId)}/settings/${encodeURIComponent(settingKey)}`,
    "GET",
  );
}

export function getMarketplaceListing(baseUrl: string, token: string, productId: string) {
  return request<Record<string, unknown>>(
    baseUrl, token, `/poc/marketplace/listings/${encodeURIComponent(productId)}`, "GET",
  );
}

export function reserveInventory(
  baseUrl: string,
  token: string,
  idempotencyKey: string,
  input: { productId: string; variantId: string; quantity: number },
) {
  return request<Record<string, unknown>>(
    baseUrl, token, "/poc/marketplace/reservations", "POST", input, idempotencyKey,
  );
}

export function releaseInventory(baseUrl: string, token: string, reservationId: string) {
  return request<Record<string, unknown>>(
    baseUrl, token,
    `/poc/marketplace/reservations/${encodeURIComponent(reservationId)}/release`,
    "POST",
    {},
  );
}

export function getPrivateResource(baseUrl: string, token: string, ownerId: string, resourceId: string) {
  return request<Record<string, unknown>>(
    baseUrl, token,
    `/poc/users/${encodeURIComponent(ownerId)}/private/${encodeURIComponent(resourceId)}`,
    "GET",
  );
}

export function authorizePrivateSubscription(baseUrl: string, token: string, ownerId: string, resourceId: string) {
  return request<Record<string, unknown>>(
    baseUrl, token,
    `/poc/users/${encodeURIComponent(ownerId)}/private/${encodeURIComponent(resourceId)}/subscription/authorize`,
    "GET",
  );
}

export function revokeViewerAccess(
  baseUrl: string,
  token: string,
  ownerId: string,
  resourceId: string,
  granteeId: string,
  idempotencyKey: string,
) {
  return request<Record<string, unknown>>(
    baseUrl, token,
    `/poc/users/${encodeURIComponent(ownerId)}/private/${encodeURIComponent(resourceId)}/grants/${encodeURIComponent(granteeId)}/revoke`,
    "POST",
    { idempotencyKey },
  );
}

export function registerMediaMetadata(
  baseUrl: string,
  token: string,
  idempotencyKey: string,
  input: { mediaType: "image" | "video"; byteSize: number; checksum: string },
) {
  return request<Record<string, unknown>>(
    baseUrl, token, "/poc/media/assets", "POST", input, idempotencyKey,
  );
}

export function completeMediaMetadata(baseUrl: string, token: string, assetId: string) {
  return request<Record<string, unknown>>(
    baseUrl, token, `/poc/media/assets/${encodeURIComponent(assetId)}/complete`, "POST", {},
  );
}

export function getMediaMetadata(baseUrl: string, token: string, assetId: string) {
  return request<Record<string, unknown>>(
    baseUrl, token, `/poc/media/assets/${encodeURIComponent(assetId)}`, "GET",
  );
}
