import { randomUUID } from 'node:crypto';
import type { NextFunction, Response } from 'express';
import type { RequestWithContext } from '../types/http-request.type';

const REQUEST_ID_HEADER = 'x-request-id';

export function requestIdMiddleware(
  req: RequestWithContext,
  res: Response,
  next: NextFunction,
): void {
  const incomingHeader = req.headers[REQUEST_ID_HEADER];
  const incomingId =
    typeof incomingHeader === 'string' &&
    incomingHeader.trim().length > 0 &&
    incomingHeader.length <= 64
      ? incomingHeader.trim()
      : undefined;

  const requestId = incomingId ?? randomUUID();
  req.requestId = requestId;
  res.setHeader(REQUEST_ID_HEADER, requestId);

  next();
}
