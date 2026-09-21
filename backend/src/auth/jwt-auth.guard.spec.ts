import { Reflector } from '@nestjs/core';
import { generateKeyPair, SignJWT, type KeyLike } from 'jose';
import { ClsService } from 'nestjs-cls';
import { JwtAuthGuard } from './jwt-auth.guard';
import { Public } from './public.decorator';

describe('JwtAuthGuard', () => {
  const issuer = 'https://example.supabase.co/auth/v1';
  const user = {
    id: 'user-1',
    role: 'VENDOR',
    organizationId: 'org-1',
    supplierId: 'supplier-1',
    isActive: true,
  };
  let privateKey: KeyLike;
  let publicKey: KeyLike;
  let guard: JwtAuthGuard;
  let request: { headers: { authorization?: string }; user?: unknown };
  let clsSet: jest.Mock;

  const contextFor = (handler = () => undefined) =>
    ({
      getHandler: () => handler,
      getClass: () => class TestController {},
      switchToHttp: () => ({ getRequest: () => request }),
    }) as never;

  const tokenFor = async (
    claims: Record<string, unknown> = {},
    signingKey = privateKey,
    expiration = '1h',
  ) =>
    new SignJWT({ sub: 'supabase-user-1', ...claims })
      .setProtectedHeader({ alg: 'ES256', kid: 'test-key' })
      .setIssuedAt()
      .setIssuer(issuer)
      .setAudience('authenticated')
      .setExpirationTime(expiration)
      .sign(signingKey);

  const expectUnauthorized = async (promise: Promise<unknown>) => {
    await expect(promise).rejects.toMatchObject({
      status: 401,
      response: { message: 'Unauthorized' },
    });
  };

  beforeAll(async () => {
    ({ privateKey, publicKey } = await generateKeyPair('ES256'));
  });

  beforeEach(() => {
    clsSet = jest.fn();
    request = { headers: {} };
    guard = new JwtAuthGuard(
      {
        get: (key: string) =>
          key === 'SUPABASE_URL' ? 'https://example.supabase.co' : undefined,
      } as never,
      {
        user: { findUnique: jest.fn().mockResolvedValue(user) },
      } as never,
      { set: clsSet } as unknown as ClsService,
      new Reflector(),
    );
    (guard as unknown as { jwks: jest.Mock }).jwks = jest
      .fn()
      .mockResolvedValue(publicKey);
  });

  it('allows a valid token and stores database identity in request and CLS', async () => {
    request.headers.authorization = `Bearer ${await tokenFor({ role: 'IT_ADMIN' })}`;

    await expect(guard.canActivate(contextFor())).resolves.toBe(true);

    expect(request.user).toEqual({
      userId: user.id,
      role: user.role,
      organizationId: user.organizationId,
      supplierId: user.supplierId,
    });
    expect(clsSet).toHaveBeenCalledWith('user', request.user);
  });

  it.each([
    ['missing header', undefined],
    ['malformed header', 'Basic token'],
    ['malformed token', 'Bearer not-a-jwt'],
  ])('rejects %s with 401', async (_, authorization) => {
    request.headers.authorization = authorization;
    await expectUnauthorized(guard.canActivate(contextFor()));
  });

  it('rejects a token with the wrong issuer', async () => {
    const token = await new SignJWT({ sub: 'supabase-user-1' })
      .setProtectedHeader({ alg: 'ES256', kid: 'test-key' })
      .setIssuedAt()
      .setIssuer('https://wrong.example/auth/v1')
      .setAudience('authenticated')
      .setExpirationTime('1h')
      .sign(privateKey);
    request.headers.authorization = `Bearer ${token}`;
    await expectUnauthorized(guard.canActivate(contextFor()));
  });

  it('rejects a token with the wrong audience', async () => {
    const token = await new SignJWT({ sub: 'supabase-user-1' })
      .setProtectedHeader({ alg: 'ES256', kid: 'test-key' })
      .setIssuedAt()
      .setIssuer(issuer)
      .setAudience('wrong-audience')
      .setExpirationTime('1h')
      .sign(privateKey);
    request.headers.authorization = `Bearer ${token}`;
    await expectUnauthorized(guard.canActivate(contextFor()));
  });

  it('rejects an expired token', async () => {
    request.headers.authorization = `Bearer ${await tokenFor({}, privateKey, '0s')}`;
    await expectUnauthorized(guard.canActivate(contextFor()));
  });

  it('rejects a token with a bad signature', async () => {
    const otherKeys = await generateKeyPair('ES256');
    request.headers.authorization = `Bearer ${await tokenFor({}, otherKeys.privateKey)}`;
    await expectUnauthorized(guard.canActivate(contextFor()));
  });

  it('rejects an unknown user with 403', async () => {
    const prisma = (
      guard as unknown as { prisma: { user: { findUnique: jest.Mock } } }
    ).prisma;
    prisma.user.findUnique.mockResolvedValueOnce(null);
    request.headers.authorization = `Bearer ${await tokenFor()}`;

    await expect(guard.canActivate(contextFor())).rejects.toMatchObject({
      status: 403,
    });
  });

  it('rejects an inactive user with 403', async () => {
    const prisma = (
      guard as unknown as { prisma: { user: { findUnique: jest.Mock } } }
    ).prisma;
    prisma.user.findUnique.mockResolvedValueOnce({ ...user, isActive: false });
    request.headers.authorization = `Bearer ${await tokenFor()}`;

    await expect(guard.canActivate(contextFor())).rejects.toMatchObject({
      status: 403,
    });
  });

  it('bypasses authentication for a public route', async () => {
    const handler = () => undefined;
    Public()(handler);

    await expect(guard.canActivate(contextFor(handler))).resolves.toBe(true);
  });
});
