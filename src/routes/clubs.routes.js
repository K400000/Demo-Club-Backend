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

const router = express.Router()

router.get('/', findAll);
router.get('/:id', findById);
router.get('/:id/members', findMembersByClubId);
router.get('/:id/events', findEventsByClubId);
router.post('/', authMiddleware, validate(clubSchema),create);
router.put('/:id', authMiddleware, validate(clubSchema), update);
router.delete('/:id', authMiddleware,remove);

export default router;