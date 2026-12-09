export type ProfileResponse = {
  userId: string;
  bio: string;
  updatedAt: string;
  synthetic: true;
};

export class ProfileApiError extends Error {
  readonly status: number;
  readonly requestId?: string;

  constructor(message: string, status: number, requestId?: string) {
    super(message);
    this.name = "ProfileApiError";
    this.status = status;
    this.requestId = requestId;
  }
}

function endpoint(baseUrl: string): string {
  const trimmed = baseUrl.trim().replace(/\\/+$/, "");
  if (!/^https?:\\/\\//i.test(trimmed)) {
    throw new ProfileApiError("Enter a valid HTTP or HTTPS API address.", 0);
  }
  return `${trimmed}/poc/profile/me`;
}

async function requestProfile(
  baseUrl: string,
  token: string,
  method: "GET" | "PATCH",
  bio?: string,
): Promise<ProfileResponse> {
  const url = endpoint(baseUrl);
  const sessionToken = token.trim();
  if (!sessionToken) throw new ProfileApiError("Enter the synthetic POC session token.", 0);

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${sessionToken}`,
        ...(method === "PATCH" ? { "Content-Type": "application/json" } : {}),
      },
      ...(method === "PATCH" ? { body: JSON.stringify({ bio }) } : {}),
    });
  } catch {
    throw new ProfileApiError(
      "Could not reach the POC API. Check the server address, network and that the backend is running.",
      0,
    );
  }

  const requestId = response.headers.get("x-request-id") ?? undefined;
  const payload: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    const body = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
    const error = body.error && typeof body.error === "object"
      ? body.error as Record<string, unknown>
      : body;
    const message = typeof error.message === "string"
      ? error.message
      : response.status === 401
        ? "The POC session is invalid, expired or revoked. Use a valid synthetic session token."
        : `Profile request failed (HTTP ${response.status}).`;
    throw new ProfileApiError(message, response.status, requestId);
  }

  if (!payload || typeof payload !== "object") {
    throw new ProfileApiError("The POC API returned an invalid profile response.", response.status, requestId);
  }
  const profile = payload as Partial<ProfileResponse>;
  if (
    typeof profile.userId !== "string" ||
    typeof profile.bio !== "string" ||
    typeof profile.updatedAt !== "string" ||
    profile.synthetic !== true
  ) {
    throw new ProfileApiError("The POC API returned an incomplete profile response.", response.status, requestId);
  }
  return profile as ProfileResponse;
}

export function getOwnProfile(baseUrl: string, token: string): Promise<ProfileResponse> {
  return requestProfile(baseUrl, token, "GET");
}

export function updateOwnProfile(
  baseUrl: string,
  token: string,
  bio: string,
): Promise<ProfileResponse> {
  return requestProfile(baseUrl, token, "PATCH", bio);
}
