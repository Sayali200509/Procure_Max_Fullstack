import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { ClsService } from 'nestjs-cls';
import {
  createRemoteJWKSet,
  decodeProtectedHeader,
  jwtVerify,
  type JWTPayload,
} from 'jose';
import { PrismaService } from '../prisma/prisma.service';
import { IS_PUBLIC_KEY } from './public.decorator';
import type { UserRole } from './permissions';

export interface AuthenticatedUser {
  userId: string;
  role: UserRole;
  organizationId: string;
  supplierId: string | null;
}

type RequestWithUser = {
  headers: { authorization?: string };
  user?: AuthenticatedUser;
};

const GENERIC_UNAUTHORIZED_MESSAGE = 'Unauthorized';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly jwks: ReturnType<typeof createRemoteJWKSet> | undefined;
  private readonly issuer: string | undefined;
  private readonly jwtSecret: string | undefined;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly cls: ClsService,
    private readonly reflector: Reflector,
  ) {
    const supabaseUrl = this.config.get<string>('SUPABASE_URL');
    this.issuer = supabaseUrl ? `${supabaseUrl}/auth/v1` : undefined;
    this.jwtSecret = this.config.get<string>('SUPABASE_JWT_SECRET');
    this.jwks = supabaseUrl
      ? createRemoteJWKSet(
          new URL(`${supabaseUrl}/auth/v1/.well-known/jwks.json`),
        )
      : undefined;
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (
      this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
        context.getHandler(),
        context.getClass(),
      ])
    ) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const token = this.readBearerToken(request.headers.authorization);

    if (!token || !this.issuer) {
      throw new UnauthorizedException(GENERIC_UNAUTHORIZED_MESSAGE);
    }

    let payload: JWTPayload;
    try {
      const { alg } = decodeProtectedHeader(token);

      if (alg === 'HS256' && this.jwtSecret) {
        ({ payload } = await jwtVerify(
          token,
          new TextEncoder().encode(this.jwtSecret),
          {
            algorithms: ['HS256'],
            issuer: this.issuer,
            audience: 'authenticated',
            clockTolerance: '5s',
          },
        ));
      } else if ((alg === 'ES256' || alg === 'RS256') && this.jwks) {
        ({ payload } = await jwtVerify(token, this.jwks, {
          algorithms: ['ES256', 'RS256'],
          issuer: this.issuer,
          audience: 'authenticated',
          clockTolerance: '5s',
        }));
      } else {
        throw new Error('Unsupported JWT algorithm');
      }
    } catch {
      throw new UnauthorizedException(GENERIC_UNAUTHORIZED_MESSAGE);
    }

    if (
      !payload.sub ||
      !payload.exp ||
      payload.exp <= Math.floor(Date.now() / 1000)
    ) {
      throw new UnauthorizedException(GENERIC_UNAUTHORIZED_MESSAGE);
    }

    const user = await this.prisma.user.findUnique({
      where: { supabaseUserId: payload.sub },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        organizationId: true,
        supplierId: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      throw new ForbiddenException('Forbidden');
    }

    const authenticatedUser: AuthenticatedUser = {
      userId: user.id,
      role: user.role,
      organizationId: user.organizationId,
      supplierId: user.supplierId,
    };

    request.user = authenticatedUser;
    this.cls.set('user', authenticatedUser);
    return true;
  }

  private readBearerToken(authorization?: string): string | undefined {
    if (!authorization) {
      return undefined;
    }

    const match = /^Bearer\s+(\S+)$/i.exec(authorization);
    return match?.[1];
  }
}
