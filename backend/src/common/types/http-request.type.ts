import type { Request } from 'express';
import type { AuthenticatedUser } from './authenticated-user.type';

export interface RequestWithContext extends Request {
  requestId?: string;
  user?: AuthenticatedUser;
}
