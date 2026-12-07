import express from 'express'
import { validate } from '../middleware/validate.js'
import { clubSchema } from '../schemas/club.schema.js'
import { authMiddleware } from '../middleware/auth.js'

import {
    getAllClubs,
    getClubById,
    createClub,
    updateClub,
    deleteClub,
    getClubMembers,
    getClubEvents
} from '../controllers/clubs.controller.js'

const router = express.Router()

router.get('/', getAllClubs);
router.get('/:id', getClubById);
router.get('/:id/members', getClubMembers);
router.get('/:id/events', getClubEvents);
router.post('/', authMiddleware, validate(clubSchema),createClub);
router.put('/:id', authMiddleware, validate(clubSchema), updateClub);
router.delete('/:id', authMiddleware,deleteClub);

export default router;