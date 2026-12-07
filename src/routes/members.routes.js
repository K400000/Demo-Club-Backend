import express from 'express'
import * as membersController from '../controllers/members.controller.js'
import { authMiddleware } from '../middleware/auth.js'

const router = express.Router()

router.get('/', membersController.getAllMembers)
router.get('/:id', membersController.getMemberById)
router.post('/', authMiddleware, membersController.createMember)
router.put('/:id', authMiddleware, membersController.updateMember)
router.delete('/:id', authMiddleware, membersController.deleteMember)

export default router