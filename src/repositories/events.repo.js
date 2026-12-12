import { email, includes } from 'zod';
import pool from '../db.js';
import prisma from '../lib/prisma.js'
import { AppError } from '../utils/AppError.js';

// 1. ดึงกิจกรรมทั้งหมด + ชื่อชมรมผู้จัด (รองรับค้นหาชื่อกิจกรรมด้วย ILIKE)
export const findAll = async (search) => {
  if (search) {
    const result = await pool.query(
      `SELECT e.id, e.title, e.date, e.club_id, c.name AS club_name
       FROM events e
       INNER JOIN clubs c ON e.club_id = c.id
       WHERE e.title ILIKE $1
       ORDER BY e.date ASC`,
      [`%${search}%`]
    );
    return result.rows;
  }

  const result = await pool.query(
    `SELECT e.id, e.title, e.date, e.club_id, c.name AS club_name
     FROM events e
     INNER JOIN clubs c ON e.club_id = c.id
     ORDER BY e.date ASC`
  );
  return result.rows;
};

// 2. ดึงกิจกรรมรายตัว
export const findById = async (id) => {
  const result = await pool.query(
    `SELECT e.id, e.title, e.date, e.club_id, c.name AS club_name
     FROM events e
     INNER JOIN clubs c ON e.club_id = c.id
     WHERE e.id = $1`,
    [id]
  );
  return result.rows[0];
};

// 3. สร้างกิจกรรมใหม่ (date ส่งรูปแบบ 'YYYY-MM-DD')
export const create = async ({ club_id, title, date }) => {
  const result = await pool.query(
    `INSERT INTO events (club_id, title, date)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [club_id, title, date]
  );
  return result.rows[0];
};

// 4. แก้ไขกิจกรรม
export const update = async (id, { club_id, title, date }) => {
  const result = await pool.query(
    `UPDATE events
     SET club_id = $1, title = $2, date = $3
     WHERE id = $4
     RETURNING *`,
    [club_id, title, date, id]
  );
  return result.rows[0];
};

// 5. ลบกิจกรรม
export const remove = async (id) => {
  const result = await pool.query('DELETE FROM events WHERE id = $1', [id]);
  return result.rowCount > 0;
};

export const registerMemberToEvent = async (eventId, memberId) => {
  return await prisma.$transaction(async(tx) => {
    const event = await tx.events.findUnique({
      where: { id: Number(eventId) },
      include: {
        _count: {
          select: { registrations: true}
        }
      }
    })

    if (!event) {
      throw new AppError(`Event with ID ${eventId} not found`, 404);
    }

    if (event._count.registrations >= event.capacity) {
      throw new AppError('Event is already at full capacity', 400);
    }

    const existingReg = await tx.eventRegistration.findUnique({
      where: {
        event_id_member_id: {
          event_id: Number(eventId),
          member_id: Number(memberId)
        }
      }
    })

    if(existingReg) {
      throw new AppError('You are already registered for this event', 409);
    }

    return await tx.eventRegistration.create({
      data: {
        event_id: Number(eventId),
        member_id: Number(memberId),
      },
      include: {
        event: { select: { id: true, title: true, capacity: true}},
        member: { select: { id: true, name: true, email: true}},
      }
    })
  })
}