import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import prisma from '../src/lib/prisma.js';

const testUser = {
  name: 'Test Auth User',
  email: 'test_auth_vitest@example.com',
  password: 'Password123!',
  club_id: 1, // เดี๋ยวจะอัปเดตด้วย ID จริงจาก DB ใน beforeAll
};

let createdTestClubId = null;

const cleanupTestData = async () => {
  await prisma.members.deleteMany({
    where: { email: testUser.email },
  });

  if (createdTestClubId) {
    await prisma.clubs.deleteMany({
      where: { id: createdTestClubId },
    });
  }
};

describe('Auth & RBAC Integration Tests', () => {
  let authCookie;

  beforeAll(async () => {
    await cleanupTestData();

    // ดึง club ที่มีอยู่จริงใน DB มา 1 อัน เพื่อใช้ club_id ที่ไม่ติด Foreign Key
    const existingClub = await prisma.clubs.findFirst();
    if (existingClub) {
      testUser.club_id = existingClub.id;
    } else {
      // กรณี DB ว่างเปล่า ให้สร้าง club สำหรับเทสขึ้นมา 1 อัน
      const newClub = await prisma.clubs.create({
        data: {
          name: 'Vitest Temp Club',
          description: 'Temporary club for auth integration test',
        },
      });
      createdTestClubId = newClub.id;
      testUser.club_id = newClub.id;
    }
  });

  afterAll(async () => {
    await cleanupTestData();
    await prisma.$disconnect();
  });

  // 1. ทดสอบ Zod Validation
  it('POST /auth/register - should fail with 400 when input is invalid', async () => {
    const res = await request(app).post('/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });

    expect(res.status).toBe(400);
  });

  // 2. ทดสอบสมัครสมาชิกสำเร็จ
  it('POST /auth/register - should register a new member and hide password_hash', async () => {
    const res = await request(app).post('/auth/register').send(testUser);

    expect(res.status).toBe(201);

    // รองรับทั้งรูปแบบ { data: ... }, { member: ... }, { user: ... } หรือส่งก้อน member ตรงๆ ใน res.body
    const createdUser = res.body.data || res.body.member || res.body.user || res.body;

    expect(createdUser.email).toBe(testUser.email);
    expect(createdUser.password_hash).toBeUndefined();
  });

  // 3. ทดสอบสมัครซ้ำด้วยอีเมลเดิม
  it('POST /auth/register - should fail with 409 when email already exists', async () => {
    const res = await request(app).post('/auth/register').send(testUser);

    expect([400, 409]).toContain(res.status);
  });

  // 4. ทดสอบ Login สำเร็จ + เก็บ httpOnly Cookie
  it('POST /auth/login - should login and set httpOnly cookie', async () => {
    const res = await request(app).post('/auth/login').send({
      email: testUser.email,
      password: testUser.password,
    });

    expect(res.status).toBe(200);

    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    expect(cookies.some((c) => c.includes('HttpOnly'))).toBe(true);

    authCookie = cookies;
  });

  // 5. ทดสอบเข้า Route ลับโดยไม่ส่ง Cookie -> ต้องได้ 401
  it('POST /clubs - should block unauthenticated user with 401', async () => {
    const res = await request(app).post('/clubs').send({
      name: 'Hacker Club',
      description: 'Should fail',
    });

    expect(res.status).toBe(401);
  });

  // 6. ทดสอบ RBAC: แนบ Cookie ของ member ธรรมดา -> ต้องผ่าน 401 ไปโดนด่าน Role ดีด 403
  it('POST /clubs - should block normal member role with 403', async () => {
    expect(authCookie).toBeDefined();

    const res = await request(app)
      .post('/clubs')
      .set('Cookie', authCookie)
      .send({
        name: 'Unauthorized Club',
        description: 'Member cannot create club',
      });

    expect(res.status).toBe(403);
  });
});