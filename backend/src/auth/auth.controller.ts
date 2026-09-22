import {
  Controller,
  Get,
  InternalServerErrorException,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { ROLE_PERMISSIONS } from './permissions';
import type { AuthenticatedUser } from './jwt-auth.guard';
import { AuthOnly } from './auth-only.decorator';

type AuthenticatedRequest = { user: AuthenticatedUser };

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('me')
  @AuthOnly()
  async me(@Req() request: AuthenticatedRequest) {
    const user = await this.prisma.user.findUnique({
      where: { id: request.user.userId },
      select: { email: true, name: true },
    });

    if (!user) {
      throw new InternalServerErrorException('Authenticated user not found');
    }

    return {
      userId: request.user.userId,
      email: user.email,
      name: user.name,
      role: request.user.role,
      organizationId: request.user.organizationId,
      supplierId: request.user.supplierId,
      permissions: ROLE_PERMISSIONS[request.user.role],
    };
  }
}
