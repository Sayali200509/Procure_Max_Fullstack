import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';

describe('AppController (e2e)', () => {
  let app: INestApplication<App> | undefined;
  const originalSupabaseUrl = process.env.SUPABASE_URL;

  beforeEach(async () => {
    process.env.SUPABASE_URL = 'https://example.supabase.co';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({ healthCheck: jest.fn().mockResolvedValue(true) })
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
  });

  it('/api/health (GET) is public', () => {
    return request(app!.getHttpServer()).get('/api/health').expect(200);
  });

  it('/api/ (GET) requires authentication', () => {
    return request(app!.getHttpServer()).get('/api/').expect(401);
  });
});
