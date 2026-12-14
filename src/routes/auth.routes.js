import express from 'express'
import * as authController from '../controllers/auth.controller.js'
import { validate } from '../middleware/validate.js'
import { loginSchema, registerSchema } from '../schemas/auth.schema.js'
import { authMiddleware } from '../middleware/auth.js'
import { loginLimiter } from '../middleware/rateLimit.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: สมัครสมาชิก
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password, club_id]
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: สมชาย ใจดี
 *               email:
 *                 type: string
 *                 format: email
 *                 example: member@example.com
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 example: Password123!
 *               club_id:
 *                 type: integer
 *                 minimum: 1
 *                 example: 1
 *     responses:
 *       201:
 *         description: สมัครสมาชิกสำเร็จ
 *       400:
 *         description: ข้อมูลไม่ถูกต้องตามเงื่อนไข
 *       409:
 *         description: อีเมลนี้มีผู้ใช้งานแล้ว
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.post('/register', validate(registerSchema), authController.register)

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: เข้าสู่ระบบและรับ httpOnly Cookie
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: test@example.com
 *               password:
 *                 type: string
 *                 example: Password123!
 *     responses:
 *       200:
 *         description: เข้าสู่ระบบสำเร็จ (เซ็ต httpOnly cookie)
 *       401:
 *         description: อีเมลหรือรหัสผ่านไม่ถูกต้อง
 *       400:
 *         description: รูปแบบข้อมูลไม่ถูกต้อง
 *       429:
 *         description: พยายามเข้าสู่ระบบเกินจำนวนที่กำหนด โปรดลองอีกครั้งภายหลัง
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.post('/login', loginLimiter, validate(loginSchema), authController.login);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: ออกจากระบบอุปกรณ์นี้
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: ออกจากระบบสำเร็จและล้างคุกกี้
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.post('/logout', authController.logout)

/**
 * @swagger
 * /auth/logout-all:
 *   post:
 *     summary: ออกจากระบบทุกอุปกรณ์
 *     tags: [Auth]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: ออกจากระบบทุกอุปกรณ์สำเร็จ
 *       401:
 *         description: ไม่ได้เข้าสู่ระบบหรือคุกกี้ไม่ถูกต้อง
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.post('/logout-all', protect, authController.logoutAll)

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: ต่ออายุ access token ด้วย refresh cookie
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: ต่ออายุ token สำเร็จและตั้งคุกกี้ใหม่
 *       401:
 *         description: ไม่มี refresh token หรือ token ไม่ถูกต้อง/หมดอายุ
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.post('/refresh', authController.refresh)

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: ดูข้อมูลสมาชิกที่เข้าสู่ระบบ
 *     tags: [Auth]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: ส่งข้อมูลสมาชิกสำเร็จ
 *       401:
 *         description: ไม่ได้เข้าสู่ระบบหรือคุกกี้ไม่ถูกต้อง
 *       404:
 *         description: ไม่พบสมาชิก
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.get('/me', authMiddleware, authController.getMe);

export default router;