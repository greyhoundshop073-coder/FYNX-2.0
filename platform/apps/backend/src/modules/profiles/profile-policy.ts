import { DomainError } from '../../platform/errors/domain-error';

export const ACCOUNT_TYPES = ['personal', 'business'] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const PROFILE_VISIBILITIES = ['public', 'private'] as const;
export type ProfileVisibility = (typeof PROFILE_VISIBILITIES)[number];

export const MESSAGE_POLICIES = ['everyone', 'people_you_follow', 'no_one'] as const;
export type MessagePolicy = (typeof MESSAGE_POLICIES)[number];

export interface ProfileLink {
  readonly label: string;
  readonly url: string;
}

export interface ProfileUpdateInput {
  readonly username?: unknown;
  readonly displayName?: unknown;
  readonly accountType?: unknown;
  readonly bio?: unknown;
  readonly avatarMediaId?: unknown;
  readonly businessCategory?: unknown;
  readonly businessEmail?: unknown;
  readonly businessPhone?: unknown;
  readonly location?: unknown;
  readonly website?: unknown;
  readonly links?: unknown;
  readonly visibility?: unknown;
  readonly discoverable?: unknown;
  readonly messagePolicy?: unknown;
}

export interface ValidatedProfileUpdate {
  readonly username?: string;
  readonly displayName?: string;
  readonly accountType?: AccountType;
  readonly bio?: string;
  readonly avatarMediaId?: string | null;
  readonly businessCategory?: string | null;
  readonly businessEmail?: string | null;
  readonly businessPhone?: string | null;
  readonly location?: string;
  readonly website?: string | null;
  readonly links?: readonly ProfileLink[];
  readonly visibility?: ProfileVisibility;
  readonly discoverable?: boolean;
  readonly messagePolicy?: MessagePolicy;
}

const USERNAME_PATTERN = /^[a-z0-9](?:[a-z0-9._]{0,27}[a-z0-9])$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
const PHONE_PATTERN = /^\+?[0-9][0-9 ()-]{5,30}$/u;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const ALLOWED_FIELDS = new Set([
  'username', 'displayName', 'accountType', 'bio', 'avatarMediaId', 'businessCategory',
  'businessEmail', 'businessPhone', 'location', 'website', 'links', 'visibility',
  'discoverable', 'messagePolicy',
]);

function invalid(message: string): never {
  throw new DomainError('VALIDATION_FAILED', message);
}

export function normalizeUsername(value: unknown): string {
  if (typeof value !== 'string') invalid('A username is required.');
  const username = value.trim().toLowerCase();
  if (username.length < 3 || username.length > 30) invalid('Usernames must be 3 to 30 characters long.');
  if (!USERNAME_PATTERN.test(username)) invalid('Usernames may contain lowercase letters, numbers, dots and underscores, and cannot start or end with a dot.');
  if (username.includes('..')) invalid('Usernames cannot contain consecutive dots.');
  if (username === 'me' || username === 'requests') invalid('That username is reserved.');
  return username;
}

function normalizeText(value: unknown, field: string, max: number, required: boolean): string {
  if (typeof value !== 'string') invalid(`${field} must be text.`);
  const trimmed = value.trim();
  if (required && trimmed.length === 0) invalid(`${field} is required.`);
  if (trimmed.length > max) invalid(`${field} must be at most ${max} characters.`);
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(trimmed)) invalid(`${field} contains unsupported characters.`);
  return trimmed;
}

function normalizeWebsite(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value !== 'string') invalid('Website must be a valid http or https URL.');
  const candidate = value.trim();
  if (candidate.length > 200) invalid('Website must be at most 200 characters.');
  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    invalid('Website must be a valid http or https URL.');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') invalid('Website must use http or https.');
  if (url.username !== '' || url.password !== '') invalid('Website URLs cannot contain credentials.');
  return url.toString();
}

function normalizeLinks(value: unknown): readonly ProfileLink[] {
  if (!Array.isArray(value)) invalid('Links must be a list.');
  if (value.length > 5) invalid('Profiles may list at most 5 links.');
  const seen = new Set<string>();
  return value.map((item) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) invalid('Each link needs a label and URL.');
    const record = item as Record<string, unknown>;
    const label = normalizeText(record.label, 'Link label', 40, true);
    const url = normalizeWebsite(record.url);
    if (url === null) invalid('Each link needs an http or https URL.');
    if (seen.has(url)) invalid('Profile links must be unique.');
    seen.add(url);
    return { label, url };
  });
}

function normalizeEmail(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value !== 'string') invalid('Business email must be a valid email address.');
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) invalid('Business email must be a valid email address.');
  return email;
}

function normalizePhone(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value !== 'string') invalid('Business phone must be a valid phone number.');
  const phone = value.trim();
  if (!PHONE_PATTERN.test(phone)) invalid('Business phone must be a valid phone number.');
  return phone;
}

export function validateProfileUpdate(body: unknown): ValidatedProfileUpdate {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) invalid('Profile update body must be an object.');
  const record = body as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.length === 0) invalid('Provide at least one profile field to update.');
  for (const key of keys) if (!ALLOWED_FIELDS.has(key)) invalid(`Unknown profile field: ${key}.`);

  const out: { -readonly [K in keyof ValidatedProfileUpdate]: ValidatedProfileUpdate[K] } = {};
  if ('username' in record) out.username = normalizeUsername(record.username);
  if ('displayName' in record) out.displayName = normalizeText(record.displayName, 'Display name', 60, true);
  if ('accountType' in record) {
    if (record.accountType !== 'personal' && record.accountType !== 'business') invalid('Account type must be personal or business.');
    out.accountType = record.accountType;
  }
  if ('bio' in record) out.bio = normalizeText(record.bio, 'Bio', 300, false);
  if ('avatarMediaId' in record) {
    if (record.avatarMediaId === null || record.avatarMediaId === '') out.avatarMediaId = null;
    else if (typeof record.avatarMediaId === 'string' && UUID_PATTERN.test(record.avatarMediaId)) out.avatarMediaId = record.avatarMediaId.toLowerCase();
    else invalid('Avatar media id must be a valid identifier.');
  }
  if ('businessCategory' in record) {
    if (record.businessCategory === null || record.businessCategory === '') out.businessCategory = null;
    else out.businessCategory = normalizeText(record.businessCategory, 'Business category', 60, true);
  }
  if ('businessEmail' in record) out.businessEmail = normalizeEmail(record.businessEmail);
  if ('businessPhone' in record) out.businessPhone = normalizePhone(record.businessPhone);
  if ('location' in record) out.location = normalizeText(record.location, 'Location', 80, false);
  if ('website' in record) out.website = normalizeWebsite(record.website);
  if ('links' in record) out.links = normalizeLinks(record.links);
  if ('visibility' in record) {
    if (record.visibility !== 'public' && record.visibility !== 'private') invalid('Visibility must be public or private.');
    out.visibility = record.visibility;
  }
  if ('discoverable' in record) {
    if (typeof record.discoverable !== 'boolean') invalid('Discoverable must be true or false.');
    out.discoverable = record.discoverable;
  }
  if ('messagePolicy' in record) {
    if (record.messagePolicy !== 'everyone' && record.messagePolicy !== 'people_you_follow' && record.messagePolicy !== 'no_one') {
      invalid('Message policy must be everyone, people_you_follow or no_one.');
    }
    out.messagePolicy = record.messagePolicy;
  }
  return out;
}

export function defaultUsernameFor(userId: string): string {
  const compact = userId.replace(/-/gu, '').toLowerCase();
  return `fynx_${compact.slice(0, 12)}`;
}
