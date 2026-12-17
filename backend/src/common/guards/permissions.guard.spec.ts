import type { ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { PERMISSIONS } from '../constants/permissions.constant';
import {
  ForbiddenResourceException,
  UnauthorizedDomainException,
} from '../exceptions/domain.exception';
import { PermissionsGuard } from './permissions.guard';

describe('PermissionsGuard', () => {
  const createContext = (permissions?: string[]): ExecutionContext =>
    ({
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => (permissions ? { user: { permissions } } : {}),
      }),
    }) as unknown as ExecutionContext;

  it('allows access on @Public() routes', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValueOnce(true),
    } as unknown as Reflector;

    const guard = new PermissionsGuard(reflector);
    expect(guard.canActivate(createContext())).toBe(true);
  });

  it('allows access when authenticated user has all required permissions', () => {
    const reflector = {
      getAllAndOverride: jest
        .fn()
        .mockReturnValueOnce(false)
        .mockReturnValueOnce([PERMISSIONS.ROLES_READ, PERMISSIONS.ROLES_MANAGE]),
    } as unknown as Reflector;

    const guard = new PermissionsGuard(reflector);
    expect(
      guard.canActivate(createContext([PERMISSIONS.ROLES_READ, PERMISSIONS.ROLES_MANAGE])),
    ).toBe(true);
  });

  it('throws ForbiddenResourceException when user lacks a required permission', () => {
    const reflector = {
      getAllAndOverride: jest
        .fn()
        .mockReturnValueOnce(false)
        .mockReturnValueOnce([PERMISSIONS.ROLES_MANAGE]),
    } as unknown as Reflector;

    const guard = new PermissionsGuard(reflector);
    expect(() => guard.canActivate(createContext([PERMISSIONS.ROLES_READ]))).toThrow(
      ForbiddenResourceException,
    );
  });

  it('throws UnauthorizedDomainException when user is missing on protected route', () => {
    const reflector = {
      getAllAndOverride: jest
        .fn()
        .mockReturnValueOnce(false)
        .mockReturnValueOnce([PERMISSIONS.AUDIT_READ]),
    } as unknown as Reflector;

    const guard = new PermissionsGuard(reflector);
    expect(() => guard.canActivate(createContext(undefined))).toThrow(UnauthorizedDomainException);
  });
});
