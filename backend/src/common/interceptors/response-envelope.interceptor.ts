import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { map, type Observable } from 'rxjs';
import type { ApiSuccessResponse } from '../types/api-response.type';

function isEnvelopedResponse(value: unknown): value is ApiSuccessResponse<unknown, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'data' in value &&
    Object.keys(value).every((key) => key === 'data' || key === 'meta')
  );
}

@Injectable()
export class ResponseEnvelopeInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      map((payload: unknown) => {
        if (payload === undefined || payload === null) {
          return { data: null };
        }
        if (isEnvelopedResponse(payload)) {
          return payload;
        }
        return { data: payload };
      }),
    );
  }
}
