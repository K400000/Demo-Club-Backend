import express from 'express'
import * as membersController from '../controllers/members.controller.js'

const router = express.Router()

router.get('/', membersController.getAllMembers)
router.get('/:id', membersController.getMemberById)
router.post('/', membersController.createMember)
router.put('/:id', membersController.updateMember)
router.delete('/:id', membersController.deleteMember)

export default router