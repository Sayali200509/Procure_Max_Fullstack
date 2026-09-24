import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PermissionsGuard } from './permissions.guard';
import { Public } from './public.decorator';
import { RequirePermissions } from './require-permissions.decorator';
import { Role } from './permissions';

describe('PermissionsGuard', () => {
  let guard: PermissionsGuard;
  let request: { user?: { role: Role } };

  const contextFor = (handler = () => undefined) =>
    ({
      getHandler: () => handler,
      getClass: () => class TestController {},
      switchToHttp: () => ({ getRequest: () => request }),
    }) as never;

  beforeEach(() => {
    guard = new PermissionsGuard(new Reflector());
    request = { user: { role: Role.PURCHASE_MANAGER } };
  });

  it('allows a role with every required permission', () => {
    const handler = () => undefined;
    RequirePermissions('canViewDashboard', 'canApprovePurchaseOrders')(handler);

    expect(guard.canActivate(contextFor(handler))).toBe(true);
  });

  it('rejects a role missing one of several required permissions', () => {
    const handler = () => undefined;
    RequirePermissions('canViewDashboard', 'canManageUsers')(handler);

    expect(() => guard.canActivate(contextFor(handler))).toThrow(
      ForbiddenException,
    );
  });

  it('rejects a protected route without permission metadata', () => {
    expect(() => guard.canActivate(contextFor())).toThrow(ForbiddenException);
  });

  it('rejects a route with empty permission metadata', () => {
    const handler = () => undefined;
    RequirePermissions()(handler);

    expect(() => guard.canActivate(contextFor(handler))).toThrow(
      ForbiddenException,
    );
  });

  it('allows a public route without a token', () => {
    request = {};
    const handler = () => undefined;
    Public()(handler);

    expect(guard.canActivate(contextFor(handler))).toBe(true);
  });

  it('rejects a request without an authenticated user', () => {
    request = {};

    expect(() => guard.canActivate(contextFor())).toThrow(
      UnauthorizedException,
    );
  });
});
