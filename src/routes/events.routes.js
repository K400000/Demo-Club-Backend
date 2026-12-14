import express from 'express';
import * as eventsController from '../controllers/events.controller.js';
import { validate } from '../middleware/validate.js';
import { eventSchema } from '../schemas/event.schema.js';
import { authMiddleware, protect, authorize } from '../middleware/auth.js';
import { register } from '../controllers/auth.controller.js';

const router = express.Router();

/**
 * @swagger
 * /events:
 *   get:
 *     summary: ดูรายการกิจกรรม
 *     tags: [Events]
 *     parameters:
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *         example: ปฐมนิเทศ
 *     responses:
 *       200:
 *         description: ส่งรายการกิจกรรมสำเร็จ
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.get('/', eventsController.getAllEvents);

/**
 * @swagger
 * /events/{id}:
 *   get:
 *     summary: ดูข้อมูลกิจกรรมตามรหัส
 *     tags: [Events]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: ส่งข้อมูลกิจกรรมสำเร็จ
 *       404:
 *         description: ไม่พบกิจกรรม
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.get('/:id', eventsController.getEventById);

/**
 * @swagger
 * /events/{id}/register:
 *   post:
 *     summary: จองเข้าร่วมกิจกรรม (ป้องกัน Overbooking ด้วย Atomic Transaction)
 *     tags: [Events]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: รหัสกิจกรรม (Event ID)
 *     responses:
 *       201:
 *         description: จองกิจกรรมสำเร็จ
 *       400:
 *         description: กิจกรรมเต็ม
 *       401:
 *         description: ไม่ได้เข้าสู่ระบบหรือไม่มีรหัสสมาชิกใน token
 *       404:
 *         description: ไม่พบกิจกรรม
 *       409:
 *         description: ลงทะเบียนกิจกรรมนี้แล้ว
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.post('/:id/register', protect, eventsController.registerForEvent)

/**
 * @swagger
 * /events:
 *   post:
 *     summary: สร้างกิจกรรม
 *     tags: [Events]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [club_id, title, date]
 *             properties:
 *               club_id:
 *                 type: integer
 *                 minimum: 1
 *                 example: 1
 *               title:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 150
 *                 example: กิจกรรมปฐมนิเทศ
 *               date:
 *                 type: string
 *                 pattern: '^\d{4}-\d{2}-\d{2}$'
 *                 example: '2026-01-15'
 *     responses:
 *       201:
 *         description: สร้างกิจกรรมสำเร็จ
 *       400:
 *         description: ข้อมูลไม่ถูกต้องหรือรหัสชมรมไม่มีอยู่
 *       401:
 *         description: ไม่ได้เข้าสู่ระบบหรือคุกกี้ไม่ถูกต้อง
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.post('/', authMiddleware, validate(eventSchema), eventsController.createEvent);

/**
 * @swagger
 * /events/{id}:
 *   put:
 *     summary: แก้ไขกิจกรรม
 *     tags: [Events]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [club_id, title, date]
 *             properties:
 *               club_id:
 *                 type: integer
 *                 minimum: 1
 *                 example: 1
 *               title:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 150
 *                 example: กิจกรรมปฐมนิเทศ
 *               date:
 *                 type: string
 *                 pattern: '^\d{4}-\d{2}-\d{2}$'
 *                 example: '2026-01-15'
 *     responses:
 *       200:
 *         description: แก้ไขกิจกรรมสำเร็จ
 *       400:
 *         description: ข้อมูลไม่ถูกต้องหรือรหัสชมรมไม่มีอยู่
 *       401:
 *         description: ไม่ได้เข้าสู่ระบบหรือคุกกี้ไม่ถูกต้อง
 *       404:
 *         description: ไม่พบกิจกรรม
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.put('/:id', authMiddleware, validate(eventSchema), eventsController.updateEvent);

/**
 * @swagger
 * /events/{id}:
 *   delete:
 *     summary: ลบกิจกรรม
 *     tags: [Events]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       204:
 *         description: ลบกิจกรรมสำเร็จ
 *       401:
 *         description: ไม่ได้เข้าสู่ระบบหรือคุกกี้ไม่ถูกต้อง
 *       403:
 *         description: ไม่มีสิทธิ์ลบกิจกรรม
 *       404:
 *         description: ไม่พบกิจกรรม
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.delete('/:id', protect, authorize('ADMIN'), authMiddleware, eventsController.deleteEvent);

export default router;