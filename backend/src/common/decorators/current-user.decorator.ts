import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UnauthorizedDomainException } from '../exceptions/domain.exception';
import type { AuthenticatedUser } from '../types/authenticated-user.type';
import type { RequestWithContext } from '../types/http-request.type';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedUser => {
    const request = ctx.switchToHttp().getRequest<RequestWithContext>();
    if (!request.user) {
      throw new UnauthorizedDomainException();
    }
    return request.user;
  },
);
