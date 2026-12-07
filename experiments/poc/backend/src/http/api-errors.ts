import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';

/**
 * One error envelope for every API failure:
 *   { error: { code, message, requestId } }
 *
 * Client-authored 4xx messages are returned because the mobile client needs to
 * render them. Server faults (5xx) are logged with the request id and, in a
 * production-like process, replaced by a generic message so internal details,
 * SQL fragments and configuration hints never reach a caller.
 */

export type ApiErrorCode =
  | 'bad_request'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'payload_too_large'
  | 'unsupported_media_type'
  | 'unprocessable_entity'
  | 'too_many_requests'
  | 'internal_error'
  | 'service_unavailable';

export type ApiErrorBody = {
  error: { code: ApiErrorCode; message: string; requestId: string };
};

export function errorCodeForStatus(status: number): ApiErrorCode {
  switch (status) {
    case HttpStatus.BAD_REQUEST:
      return 'bad_request';
    case HttpStatus.UNAUTHORIZED:
      return 'unauthorized';
    case HttpStatus.FORBIDDEN:
      return 'forbidden';
    case HttpStatus.NOT_FOUND:
      return 'not_found';
    case HttpStatus.CONFLICT:
      return 'conflict';
    case HttpStatus.PAYLOAD_TOO_LARGE:
      return 'payload_too_large';
    case HttpStatus.UNSUPPORTED_MEDIA_TYPE:
      return 'unsupported_media_type';
    case HttpStatus.UNPROCESSABLE_ENTITY:
      return 'unprocessable_entity';
    case HttpStatus.TOO_MANY_REQUESTS:
      return 'too_many_requests';
    case HttpStatus.SERVICE_UNAVAILABLE:
      return 'service_unavailable';
    default:
      return status >= 500 ? 'internal_error' : 'bad_request';
  }
}

const SAFE_REQUEST_ID = /^[A-Za-z0-9._:-]{8,64}$/;

export function requestIdFor(headers: Record<string, unknown> | undefined): string {
  const provided = headers?.['x-request-id'];
  if (typeof provided === 'string' && SAFE_REQUEST_ID.test(provided)) return provided;
  return randomUUID();
}

function messageFromException(exception: unknown): string {
  if (exception instanceof HttpException) {
    const response = exception.getResponse();
    if (typeof response === 'string') return response;
    if (response && typeof response === 'object') {
      const message = (response as { message?: unknown }).message;
      if (typeof message === 'string') return message;
      if (Array.isArray(message)) {
        const parts = message.filter((part): part is string => typeof part === 'string');
        if (parts.length > 0) return parts.join('; ');
      }
    }
    return exception.message;
  }
  return 'Internal server error';
}

function isProductionLike(): boolean {
  return process.env.NODE_ENV === 'production';
}

export function buildErrorBody(
  status: number,
  message: string,
  requestId: string,
  productionLike = isProductionLike(),
): ApiErrorBody {
  const serverFault = status >= 500;
  return {
    error: {
      code: errorCodeForStatus(status),
      message: serverFault && productionLike ? 'Internal server error' : message,
      requestId,
    },
  };
}

type MinimalRequest = {
  method?: string;
  url?: string;
  headers?: Record<string, unknown>;
  requestId?: string;
};

type MinimalResponse = {
  status(code: number): { json(body: unknown): unknown };
  setHeader?(name: string, value: string): unknown;
  headersSent?: boolean;
};

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('ApiExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<MinimalRequest>();
    const response = http.getResponse<MinimalResponse>();

    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const requestId = request.requestId ?? requestIdFor(request.headers);
    const body = buildErrorBody(status, messageFromException(exception), requestId);

    if (status >= 500) {
      // Log identifiers and the stack only. Request bodies, authorization
      // headers and token material are deliberately never logged.
      const detail = exception instanceof Error ? exception.stack ?? exception.message : String(exception);
      this.logger.error(
        `request failed requestId=${requestId} status=${status} method=${request.method ?? '?'} path=${request.url ?? '?'} detail=${detail}`,
      );
    }

    if (response.setHeader) response.setHeader('x-request-id', requestId);
    if (response.headersSent) return;
    response.status(status).json(body);
  }
}
