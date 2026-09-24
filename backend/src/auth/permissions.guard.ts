import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from './public.decorator';
import { AUTH_ONLY_KEY } from './auth-only.decorator';
import { PERMISSIONS_KEY } from './require-permissions.decorator';
import { ROLE_PERMISSIONS, type PermissionName } from './permissions';
import type { AuthenticatedUser } from './jwt-auth.guard';

type RequestWithUser = { user?: AuthenticatedUser };

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    if (
      this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
        context.getHandler(),
        context.getClass(),
      ])
    ) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    if (!request.user) {
      throw new UnauthorizedException('Unauthorized');
    }

    if (
      this.reflector.getAllAndOverride<boolean>(AUTH_ONLY_KEY, [
        context.getHandler(),
        context.getClass(),
      ])
    ) {
      return true;
    }

    const requiredPermissions = this.reflector.getAllAndOverride<
      PermissionName[] | undefined
    >(PERMISSIONS_KEY, [context.getHandler(), context.getClass()]);

    if (!requiredPermissions || requiredPermissions.length === 0) {
      throw new ForbiddenException('Forbidden');
    }

    const rolePermissions = ROLE_PERMISSIONS[request.user.role];
    if (
      !rolePermissions ||
      requiredPermissions.some(
        (permission) => !rolePermissions.includes(permission),
      )
    ) {
      throw new ForbiddenException('Forbidden');
    }

    return true;
  }
}
