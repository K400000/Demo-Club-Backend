import express from 'express'
import * as membersController from '../controllers/members.controller.js'
import { authMiddleware, protect, authorize } from '../middleware/auth.js'

const router = express.Router()

/**
 * @swagger
 * /members:
 *   get:
 *     summary: ดูรายการสมาชิก
 *     tags: [Members]
 *     parameters:
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *         example: สมชาย
 *       - in: query
 *         name: q
 *         required: false
 *         schema:
 *           type: string
 *         example: member@example.com
 *       - in: query
 *         name: club_id
 *         required: false
 *         schema:
 *           type: integer
 *         example: 1
 *       - in: query
 *         name: sort
 *         required: false
 *         schema:
 *           type: string
 *           enum: [id, name, email]
 *         example: name
 *       - in: query
 *         name: order
 *         required: false
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *         example: asc
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *         example: 1
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         example: 10
 *     responses:
 *       200:
 *         description: ส่งรายการสมาชิกสำเร็จ
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.get('/', membersController.findAll)

/**
 * @swagger
 * /members/{id}:
 *   get:
 *     summary: ดูข้อมูลสมาชิกตามรหัส
 *     tags: [Members]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: ส่งข้อมูลสมาชิกสำเร็จ
 *       404:
 *         description: ไม่พบสมาชิก
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.get('/:id', membersController.findById)

/**
 * @swagger
 * /members:
 *   post:
 *     summary: สร้างบัญชีสมาชิก
 *     tags: [Members]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password_hash, club_id]
 *             properties:
 *               name:
 *                 type: string
 *                 example: สมชาย ใจดี
 *               email:
 *                 type: string
 *                 format: email
 *                 example: member@example.com
 *               password_hash:
 *                 type: string
 *                 example: '$2b$10$hashed-password'
 *               club_id:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: สร้างสมาชิกสำเร็จ
 *       400:
 *         description: ข้อมูลที่จำเป็นไม่ครบหรือรหัสชมรมไม่ถูกต้อง
 *       401:
 *         description: ไม่ได้เข้าสู่ระบบหรือคุกกี้ไม่ถูกต้อง
 *       409:
 *         description: อีเมลนี้มีผู้ใช้งานแล้ว
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.post('/', authMiddleware, membersController.create)

/**
 * @swagger
 * /members/{id}:
 *   put:
 *     summary: แก้ไขข้อมูลสมาชิก
 *     tags: [Members]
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
 *             required: [name, email, club_id]
 *             properties:
 *               name:
 *                 type: string
 *                 example: สมชาย ใจดี
 *               email:
 *                 type: string
 *                 format: email
 *                 example: member@example.com
 *               club_id:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       200:
 *         description: แก้ไขข้อมูลสมาชิกสำเร็จ
 *       400:
 *         description: ข้อมูลที่จำเป็นไม่ครบหรือรหัสชมรมไม่ถูกต้อง
 *       401:
 *         description: ไม่ได้เข้าสู่ระบบหรือคุกกี้ไม่ถูกต้อง
 *       404:
 *         description: ไม่พบสมาชิก
 *       409:
 *         description: อีเมลนี้มีผู้ใช้งานแล้ว
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.put('/:id', authMiddleware, membersController.update)

/**
 * @swagger
 * /members/{id}:
 *   delete:
 *     summary: ลบสมาชิก
 *     tags: [Members]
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
 *         description: ลบสมาชิกสำเร็จ
 *       401:
 *         description: ไม่ได้เข้าสู่ระบบหรือคุกกี้ไม่ถูกต้อง
 *       403:
 *         description: ไม่มีสิทธิ์ลบสมาชิก
 *       404:
 *         description: ไม่พบสมาชิก
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.delete('/:id', protect, authorize('ADMIN'), authMiddleware, membersController.remove)

export default router