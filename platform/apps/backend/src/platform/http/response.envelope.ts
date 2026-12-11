import {
  ArgumentsHost,
  CallHandler,
  Catch,
  ExceptionFilter,
  ExecutionContext,
  HttpException,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import type { Response } from 'express';
import { map, type Observable } from 'rxjs';
import { DomainError } from '../errors/domain-error';
import { currentRequestId } from './request-context';

export interface SuccessEnvelope<T> {
  readonly data: T;
  readonly meta: {
    readonly requestId: string;
    readonly apiVersion: string;
  };
}

export interface ErrorEnvelope {
  readonly error: {
    readonly code: string;
    readonly message: string;
    readonly requestId: string;
    readonly details?: Record<string, unknown>;
  };
}

export const API_VERSION = '1';

/**
 * One success shape for every endpoint: { data, meta }. Controllers return the
 * domain payload only; the envelope is added here so clients never see two
 * different success formats.
 */
@Injectable()
export class ResponseEnvelopeInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<SuccessEnvelope<unknown>> {
    const requestId = currentRequestId();
    return next.handle().pipe(
      map((data: unknown) => ({
        data,
        meta: { requestId, apiVersion: API_VERSION },
      })),
    );
  }
}

interface NormalisedError {
  status: number;
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

function normalise(exception: unknown): NormalisedError {
  if (exception instanceof DomainError) {
    return {
      status: exception.status,
      code: exception.code,
      message: exception.message,
      ...(exception.details ? { details: exception.details } : {}),
    };
  }

  if (exception instanceof HttpException) {
    const status = exception.getStatus();
    const payload = exception.getResponse();
    const fallbackCode =
      status === 404
        ? 'NOT_FOUND'
        : status === 401
          ? 'UNAUTHENTICATED'
          : status === 403
            ? 'FORBIDDEN'
            : status === 409
              ? 'CONFLICT'
              : status === 422
                ? 'VALIDATION_FAILED'
                : status >= 500
                  ? 'INTERNAL'
                  : 'VALIDATION_FAILED';
    const message =
      typeof payload === 'string'
        ? payload
        : typeof payload === 'object' && payload !== null && 'message' in payload
          ? String((payload as { message: unknown }).message)
          : exception.message;
    return { status, code: fallbackCode, message };
  }

  return {
    status: 500,
    code: 'INTERNAL',
    message: 'An unexpected error occurred. The request id can be used to trace it.',
  };
}

@Catch()
@Injectable()
export class ErrorEnvelopeFilter implements ExceptionFilter {
  private readonly logger = new Logger(ErrorEnvelopeFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const requestId = currentRequestId();
    const { status, code, message, details } = normalise(exception);

    if (status >= 500) {
      // Exception messages and stack traces can contain credentials, SQL
      // parameters or user-supplied content. Logs retain correlation and
      // diagnostic classification without serialising those values.
      this.logger.error(
        JSON.stringify({
          event: 'http.request.failed',
          requestId,
          statusCode: status,
          errorCode: code,
          exceptionType: exception instanceof Error ? exception.constructor.name : 'UnknownError',
        }),
      );
    }

    const body: ErrorEnvelope = {
      error: {
        code,
        message,
        requestId,
        ...(details ? { details } : {}),
      },
    };

    response.status(status).json(body);
  }
}
