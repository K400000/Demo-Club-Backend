import express from 'express'
import { validate } from '../middleware/validate.js'
import { clubSchema } from '../schemas/club.schema.js'
import { authMiddleware } from '../middleware/auth.js'

import {
    findAll,
    findById,
    create,
    update,
    remove,
    findMembersByClubId,
    findEventsByClubId,
    uploadLogo
} from '../controllers/clubs.controller.js'

import { protect , authorize } from '../middleware/auth.js'
import { uploadClubLogo } from '../middleware/upload.middleware.js'
import { ro } from 'zod/locales'

const router = express.Router()

/**
 * @swagger
 * /clubs:
 *   get:
 *     summary: ดูรายการชมรม
 *     tags: [Clubs]
 *     parameters:
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *         example: ดนตรี
 *       - in: query
 *         name: sort
 *         required: false
 *         schema:
 *           type: string
 *           enum: [id, name]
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
 *         description: ส่งรายการชมรมสำเร็จ
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.get('/', findAll);

/**
 * @swagger
 * /clubs/{id}:
 *   get:
 *     summary: ดูข้อมูลชมรมตามรหัส
 *     tags: [Clubs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: ส่งข้อมูลชมรมสำเร็จ
 *       404:
 *         description: ไม่พบชมรม
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.get('/:id', findById);

/**
 * @swagger
 * /clubs/{id}/members:
 *   get:
 *     summary: ดูสมาชิกในชมรม
 *     tags: [Clubs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: ส่งรายการสมาชิกของชมรมสำเร็จ
 *       404:
 *         description: ไม่พบชมรม
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.get('/:id/members', findMembersByClubId);

/**
 * @swagger
 * /clubs/{id}/events:
 *   get:
 *     summary: ดูกิจกรรมของชมรม
 *     tags: [Clubs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: ส่งรายการกิจกรรมของชมรมสำเร็จ
 *       404:
 *         description: ไม่พบชมรม
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.get('/:id/events', findEventsByClubId);

/**
 * @swagger
 * /clubs:
 *   post:
 *     summary: สร้างชมรม
 *     tags: [Clubs]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: ชมรมดนตรี
 *               description:
 *                 type: string
 *                 maxLength: 500
 *                 example: ชมรมสำหรับผู้ที่สนใจดนตรี
 *     responses:
 *       201:
 *         description: สร้างชมรมสำเร็จ
 *       400:
 *         description: ข้อมูลไม่ถูกต้องตามเงื่อนไข
 *       401:
 *         description: ไม่ได้เข้าสู่ระบบหรือคุกกี้ไม่ถูกต้อง
 *       403:
 *         description: ไม่มีสิทธิ์จัดการชมรม
 *       409:
 *         description: ข้อมูลชมรมซ้ำ
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.post('/', protect, authorize('ADMIN') ,authMiddleware, validate(clubSchema),create);

/**
 * @swagger
 * /clubs/{id}/logo:
 *   post:
 *     summary: อัปโหลดโลโก้ชมรม
 *     tags: [Clubs]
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [logo]
 *             properties:
 *               logo:
 *                 type: string
 *                 format: binary
 *                 description: ไฟล์ JPEG, PNG หรือ WEBP ขนาดไม่เกิน 2 MB
 *     responses:
 *       200:
 *         description: อัปโหลดโลโก้สำเร็จ
 *       400:
 *         description: ไม่มีไฟล์ ไฟล์ไม่รองรับ หรือขนาดเกิน 2 MB
 *       401:
 *         description: ไม่ได้เข้าสู่ระบบหรือคุกกี้ไม่ถูกต้อง
 *       403:
 *         description: ไม่มีสิทธิ์จัดการชมรม
 *       404:
 *         description: ไม่พบชมรม
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.post('/:id/logo', protect, authorize('ADMIN'), uploadClubLogo.single('logo'), uploadLogo);

/**
 * @swagger
 * /clubs/{id}:
 *   put:
 *     summary: แก้ไขข้อมูลชมรม
 *     tags: [Clubs]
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
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: ชมรมดนตรี
 *               description:
 *                 type: string
 *                 maxLength: 500
 *                 example: ชมรมสำหรับผู้ที่สนใจดนตรี
 *     responses:
 *       200:
 *         description: แก้ไขข้อมูลชมรมสำเร็จ
 *       400:
 *         description: ข้อมูลไม่ถูกต้องตามเงื่อนไข
 *       401:
 *         description: ไม่ได้เข้าสู่ระบบหรือคุกกี้ไม่ถูกต้อง
 *       403:
 *         description: ไม่มีสิทธิ์จัดการชมรม
 *       404:
 *         description: ไม่พบชมรม
 *       409:
 *         description: ข้อมูลชมรมซ้ำ
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.put('/:id', protect, authorize('ADMIN'), authMiddleware, validate(clubSchema), update);

/**
 * @swagger
 * /clubs/{id}:
 *   delete:
 *     summary: ลบชมรม
 *     tags: [Clubs]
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
 *         description: ลบชมรมสำเร็จ
 *       401:
 *         description: ไม่ได้เข้าสู่ระบบหรือคุกกี้ไม่ถูกต้อง
 *       403:
 *         description: ไม่มีสิทธิ์จัดการชมรม
 *       404:
 *         description: ไม่พบชมรม
 *       500:
 *         description: เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์
 */
router.delete('/:id', protect, authorize('ADMIN'), authMiddleware,remove);

export default router;