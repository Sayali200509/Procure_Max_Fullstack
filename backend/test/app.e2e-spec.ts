import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { SignJWT } from 'jose';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';
import { ROLE_PERMISSIONS, Role } from './../src/auth/permissions';

describe('AppController (e2e)', () => {
  let app: INestApplication<App> | undefined;
  let role = Role.PURCHASE_MANAGER;
  const originalSupabaseUrl = process.env.SUPABASE_URL;
  const originalJwtSecret = process.env.SUPABASE_JWT_SECRET;

  const tokenFor = () =>
    new SignJWT({ sub: 'supabase-user-1' })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setIssuer('https://example.supabase.co/auth/v1')
      .setAudience('authenticated')
      .setExpirationTime('1h')
      .sign(new TextEncoder().encode('test-jwt-secret'));

  beforeEach(async () => {
    process.env.SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_JWT_SECRET = 'test-jwt-secret';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        healthCheck: jest.fn().mockResolvedValue(true),
        user: {
          findUnique: jest.fn().mockImplementation(() => ({
            id: 'user-1',
            email: 'user@example.com',
            name: 'Test User',
            role,
            organizationId: 'org-1',
            supplierId: null,
            isActive: true,
          })),
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterEach(async () => {
    if (app) {
      await app.close();
      app = undefined;
    }
    if (originalSupabaseUrl === undefined) {
      delete process.env.SUPABASE_URL;
    } else {
      process.env.SUPABASE_URL = originalSupabaseUrl;
    }
    if (originalJwtSecret === undefined) {
      delete process.env.SUPABASE_JWT_SECRET;
    } else {
      process.env.SUPABASE_JWT_SECRET = originalJwtSecret;
    }
  });

  it('/api/health (GET) is public', () => {
    return request(app!.getHttpServer()).get('/api/health').expect(200);
  });

  it('/api/ (GET) requires authentication', () => {
    return request(app!.getHttpServer()).get('/api/').expect(401);
  });

  it.each([Role.PURCHASE_MANAGER, Role.IT_ADMIN])(
    '/api/auth/me (GET) returns permissions for %s',
    async (testRole) => {
      role = testRole;

      await request(app!.getHttpServer())
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${await tokenFor()}`)
        .expect(200)
        .expect(({ body }) => {
          expect(body).toEqual({
            userId: 'user-1',
            email: 'user@example.com',
            name: 'Test User',
            role: testRole,
            organizationId: 'org-1',
            supplierId: null,
            permissions: ROLE_PERMISSIONS[testRole],
          });
        });
    },
  );
});
