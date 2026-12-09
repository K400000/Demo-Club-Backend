import express from 'express'
import * as membersController from '../controllers/members.controller.js'
import { authMiddleware } from '../middleware/auth.js'

const router = express.Router()

router.get('/', membersController.findAll)
router.get('/:id', membersController.findById)
router.post('/', authMiddleware, membersController.create)
router.put('/:id', authMiddleware, membersController.update)
router.delete('/:id', authMiddleware, membersController.remove)

export default router