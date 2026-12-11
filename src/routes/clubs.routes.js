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
    findEventsByClubId
} from '../controllers/clubs.controller.js'

import { protect , authorize } from '../middleware/auth.js'


const router = express.Router()

router.get('/', findAll);
router.get('/:id', findById);
router.get('/:id/members', findMembersByClubId);
router.get('/:id/events', findEventsByClubId);
router.post('/', protect, authorize('ADMIN') ,authMiddleware, validate(clubSchema),create);
router.put('/:id', protect, authorize('ADMIN'), authMiddleware, validate(clubSchema), update);
router.delete('/:id', protect, authorize('ADMIN'), authMiddleware,remove);

export default router;