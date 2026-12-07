import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';

const email = process.env.AUTH_DEMO_EMAIL ?? '';
const password = process.env.AUTH_DEMO_PASSWORD ?? '';

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects the demo user with a wrong password', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'definitely-not-the-password' })
      .expect(401);
  });

  it('returns an access token for the demo user', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(201);

    expect(typeof response.body.accessToken).toBe('string');
    expect(response.body.email).toBe(email);
  });

  it('rejects /notes without a token', () => {
    return request(app.getHttpServer()).get('/notes').expect(401);
  });

  it('allows /notes with a valid token', async () => {
    const { body } = await request(app.getHttpServer()).post('/auth/login').send({ email, password });

    const response = await request(app.getHttpServer())
      .get('/notes')
      .set('Authorization', `Bearer ${body.accessToken}`)
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
  });
});
