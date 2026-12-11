import express from 'express'
import * as authController from '../controllers/auth.controller.js'
import { validate } from '../middleware/validate.js'
import { loginSchema, registerSchema } from '../schemas/auth.schema.js'
import { authMiddleware } from '../middleware/auth.js'
import { loginLimiter } from '../middleware/rateLimit.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

router.post('/register', validate(registerSchema), authController.register)
router.post('/login', loginLimiter, validate(loginSchema), authController.login);
router.post('/logout', authController.logout)
router.post('/logout-all', protect, authController.logoutAll)
router.post('/refresh', authController.refresh)
router.get('/me', authMiddleware, authController.getMe);

export default router;