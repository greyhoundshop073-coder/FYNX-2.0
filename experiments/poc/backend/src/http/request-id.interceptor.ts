import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { requestIdFor } from './api-errors';

type MinimalRequest = {
  headers?: Record<string, unknown>;
  requestId?: string;
};

type MinimalResponse = {
  setHeader?(name: string, value: string): unknown;
};

/**
 * Assigns a correlation id to every HTTP request and echoes it as
 * `x-request-id`.
 *
 * This lives in the module (not the bootstrap function) so the same behaviour
 * applies to test-hosted and embedded apps. The value is validated: a caller
 * cannot inject arbitrary text into logs or response headers.
 */
@Injectable()
export class RequestIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();

    const http = context.switchToHttp();
    const request = http.getRequest<MinimalRequest>();
    const response = http.getResponse<MinimalResponse>();

    const requestId = request.requestId ?? requestIdFor(request.headers);
    request.requestId = requestId;
    response.setHeader?.('x-request-id', requestId);

    return next.handle();
  }
}
