import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  OnModuleInit,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { PoolClient } from 'pg';
import { PostgresPoolService } from './postgres-pool.service';
import { SessionService } from './session.service';

type ProfileRow = {
  user_id: string;
  bio: string;
  updated_at: Date | string;
};

const MAX_BIO_CODE_POINTS = 500;

function safeSchemaName(): string {
  const value = process.env.POC_PROFILE_SCHEMA ?? 'public';
  if (!/^[a-z0-9_]{1,48}$/.test(value)) {
    throw new InternalServerErrorException('Invalid isolated POC profile schema name');
  }
  return value;
}

@Injectable()
export class ProfileService implements OnModuleInit {
  private readonly profilesTable: string;

  constructor(
    private readonly database: PostgresPoolService,
    private readonly sessions: SessionService,
  ) {
    const schema = safeSchemaName();
    this.profilesTable = `"${schema}"."fynx_poc_profiles"`;
  }

  async onModuleInit(): Promise<void> {
    // AppModule is also used by in-memory session-only tests. The profile
    // capability itself remains unavailable unless a persistent POC DB exists.
    if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) return;

    const schema = safeSchemaName();
    await this.database.pool.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);
    await this.database.pool.query(`
      CREATE TABLE IF NOT EXISTS ${this.profilesTable} (
        user_id text PRIMARY KEY,
        bio text NOT NULL DEFAULT '',
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT fynx_poc_profiles_bio_length
          CHECK (char_length(bio) <= ${MAX_BIO_CODE_POINTS})
      )
    `);
    await this.database.pool.query(
      `INSERT INTO ${this.profilesTable} (user_id, bio)
       VALUES ('user-a', 'Synthetic USER-A profile'), ('user-b', 'Synthetic USER-B profile'),
              ('user-c', 'Synthetic USER-C profile')
       ON CONFLICT (user_id) DO NOTHING`,
    );
  }

  private assertPocDatabase(): void {
    if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
      throw new InternalServerErrorException(
        'Profile API requires the isolated POC database configuration',
      );
    }
  }

  private validationError(field: string, message: string): never {
    throw new BadRequestException({
      code: 'VALIDATION_ERROR',
      message: 'Profile input is invalid',
      fieldErrors: { [field]: message },
    });
  }

  private normalizeBio(payload: unknown): string {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return this.validationError('bio', 'Enter a bio as text.');
    }

    const body = payload as Record<string, unknown>;
    const keys = Object.keys(body);
    if (keys.length !== 1 || keys[0] !== 'bio') {
      return this.validationError(
        'bio',
        'Only the bio field can be updated. Profile ownership comes from your signed-in session.',
      );
    }
    if (typeof body.bio !== 'string') {
      return this.validationError('bio', 'Bio must be text.');
    }

    const bio = body.bio.trim();
    if (bio.includes('\u0000')) {
      return this.validationError('bio', 'Bio contains an unsupported character.');
    }
    if (Array.from(bio).length > MAX_BIO_CODE_POINTS) {
      return this.validationError(
        'bio',
        `Bio must be ${MAX_BIO_CODE_POINTS} characters or fewer.`,
      );
    }
    return bio;
  }

  private shape(row: ProfileRow) {
    const updatedAt = row.updated_at instanceof Date
      ? row.updated_at.toISOString()
      : new Date(row.updated_at).toISOString();
    return {
      userId: row.user_id,
      bio: row.bio,
      updatedAt,
      synthetic: true,
    };
  }

  private rethrowSafe(error: unknown): never {
    if (error instanceof HttpException) throw error;
    throw new ServiceUnavailableException({
      code: 'PROFILE_SERVICE_UNAVAILABLE',
      message: 'Profile service is temporarily unavailable. Please retry.',
    });
  }

  async getOwnProfile(sessionToken: string | undefined) {
    this.assertPocDatabase();

    let client: PoolClient;
    try {
      client = await this.database.pool.connect();
    } catch (error) {
      return this.rethrowSafe(error);
    }

    try {
      await client.query('BEGIN');
      const session = await this.sessions.authenticateInTransaction(client, sessionToken);
      await client.query(
        `INSERT INTO ${this.profilesTable} (user_id, bio)
         VALUES ($1, '') ON CONFLICT (user_id) DO NOTHING`,
        [session.subjectId],
      );
      const result = await client.query<ProfileRow>(
        `SELECT user_id, bio, updated_at
         FROM ${this.profilesTable}
         WHERE user_id = $1
         FOR SHARE`,
        [session.subjectId],
      );
      if (!result.rows[0]) {
        throw new ServiceUnavailableException({
          code: 'PROFILE_READ_FAILED',
          message: 'Profile could not be loaded. Please retry.',
        });
      }
      const profile = this.shape(result.rows[0]);
      await client.query('COMMIT');
      return profile;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      return this.rethrowSafe(error);
    } finally {
      client.release();
    }
  }

  async updateOwnProfile(sessionToken: string | undefined, payload: unknown) {
    this.assertPocDatabase();

    let client: PoolClient;
    try {
      client = await this.database.pool.connect();
    } catch (error) {
      return this.rethrowSafe(error);
    }

    let subjectId: string;
    try {
      await client.query('BEGIN');
      const session = await this.sessions.authenticateInTransaction(client, sessionToken);
      subjectId = session.subjectId;
      const bio = this.normalizeBio(payload);

      await client.query(
        `INSERT INTO ${this.profilesTable} (user_id, bio)
         VALUES ($1, '') ON CONFLICT (user_id) DO NOTHING`,
        [subjectId],
      );
      await client.query(
        `UPDATE ${this.profilesTable}
         SET bio = $2, updated_at = clock_timestamp()
         WHERE user_id = $1`,
        [subjectId, bio],
      );
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      return this.rethrowSafe(error);
    } finally {
      client.release();
    }

    // The success response is built from a fresh server read after COMMIT,
    // never from the client's submitted value or an uncommitted UPDATE row.
    try {
      const result = await this.database.pool.query<ProfileRow>(
        `SELECT user_id, bio, updated_at
         FROM ${this.profilesTable}
         WHERE user_id = $1`,
        [subjectId],
      );
      if (!result.rows[0]) {
        throw new ServiceUnavailableException({
          code: 'PROFILE_READBACK_FAILED',
          message: 'Profile was saved but could not be confirmed. Please retry.',
        });
      }
      return this.shape(result.rows[0]);
    } catch (error) {
      return this.rethrowSafe(error);
    }
  }
}
