// tests/event-registration.test.js
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import prisma from '../src/lib/prisma.js';

const testEmails = [
  'race_user_1@example.com',
  'race_user_2@example.com',
  'race_user_3@example.com',
];

let testClubId;
let testEventId;
const TEST_CLUB_NAME = 'Vitest Event Club';
const userCookies = [];

const cleanup = async () => {
  // 1. หา Club เก่าที่อาจค้างอยู่จากรอบที่แล้วด้วยชื่อ
  const existingClub = await prisma.clubs.findUnique({
    where: { name: TEST_CLUB_NAME },
  });

  if (existingClub) {
    const events = await prisma.events.findMany({
      where: { club_id: existingClub.id },
      select: { id: true },
    });
    const eventIds = events.map((e) => e.id);

    if (eventIds.length > 0) {
      await prisma.eventRegistration.deleteMany({
        where: { event_id: { in: eventIds } },
      });
      await prisma.events.deleteMany({
        where: { id: { in: eventIds } },
      });
    }
  }

  await prisma.members.deleteMany({
    where: { email: { in: testEmails } },
  });

  await prisma.clubs.deleteMany({
    where: { name: TEST_CLUB_NAME },
  });
};

describe('Event Registration & Concurrency Integration Tests', () => {
  beforeAll(async () => {
    await cleanup();

    // 1. สร้าง Club และ Event สำหรับเทส (ตั้ง capacity = 1 เพื่อทดสอบแย่งที่นั่ง)
    const club = await prisma.clubs.create({
      data: {
        name: TEST_CLUB_NAME,
        description: 'Club for concurrency test',
      },
    });
    testClubId = club.id;

    const event = await prisma.events.create({
      data: {
        title: 'Limited 1-Seat Workshop',
        date: new Date(Date.now() + 86400000),
        capacity: 1,
        registered_count: 0,
        club_id: testClubId,
      },
    });
    testEventId = event.id;

    // 2. สมัครสมาชิก + Login เก็บ httpOnly Cookie ทั้ง 3 คน
    for (let i = 0; i < testEmails.length; i++) {
      const payload = {
        name: `Race User ${i + 1}`,
        email: testEmails[i],
        password: 'Password123!',
        club_id: testClubId,
      };

      await request(app).post('/auth/register').send(payload);
      const loginRes = await request(app).post('/auth/login').send({
        email: payload.email,
        password: payload.password,
      });

      userCookies.push(loginRes.headers['set-cookie']);
    }
  });

  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  // 1. ทดสอบจองกิจกรรมสำเร็จ (คนที่ 1 จอง 1 ที่นั่งสุดท้าย)
  it('POST /events/:id/register - should register successfully when seats available', async () => {
    const res = await request(app)
      .post(`/events/${testEventId}/register`)
      .set('Cookie', userCookies[0]);

    expect(res.status).toBe(201);

    const updatedEvent = await prisma.events.findUnique({
      where: { id: testEventId },
    });
    expect(updatedEvent.registered_count).toBe(1);
  });

  // 2. ทดสอบจองซ้ำ (คนที่ 1 กดจองซ้ำอีกรอบ)
  it('POST /events/:id/register - should block duplicate registration', async () => {
    const res = await request(app)
      .post(`/events/${testEventId}/register`)
      .set('Cookie', userCookies[0]);

    expect([400, 409]).toContain(res.status);
  });

  // 3. ทดสอบ Race Condition: รีเซ็ตที่นั่งกลับเป็น 0/1 แล้วให้ 3 คนกดยิงพร้อมกันเสี้ยววินาทีเดียว!
  it('POST /events/:id/register - should prevent overbooking under concurrent requests', async () => {
    // รีเซ็ตข้อมูลการจองของ Event นี้ให้ว่าง (0/1 ที่นั่ง)
    await prisma.eventRegistration.deleteMany({
      where: { event_id: testEventId },
    });
    await prisma.events.update({
      where: { id: testEventId },
      data: { registered_count: 0 },
    });

    // ยิง Request จองพร้อมกันทั้ง 3 คนแบบ Parallel (Promise.all)
    const responses = await Promise.all([
      request(app).post(`/events/${testEventId}/register`).set('Cookie', userCookies[0]),
      request(app).post(`/events/${testEventId}/register`).set('Cookie', userCookies[1]),
      request(app).post(`/events/${testEventId}/register`).set('Cookie', userCookies[2]),
    ]);

    const statuses = responses.map((r) => r.status);
    const successCount = statuses.filter((s) => s === 201).length;
    const failCount = statuses.filter((s) => s === 400 || s === 409).length;

    // ต้องมีผู้ชนะแค่ 1 คน และอีก 2 คนต้องโดนดีดออก
    expect(successCount).toBe(1);
    expect(failCount).toBe(2);

    // เช็กความถูกต้องระดับ Database จริง
    const finalEvent = await prisma.events.findUnique({
      where: { id: testEventId },
    });
    const totalRows = await prisma.eventRegistration.count({
      where: { event_id: testEventId },
    });

    expect(finalEvent.registered_count).toBe(1);
    expect(totalRows).toBe(1);
  });
});