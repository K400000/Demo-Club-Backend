import { Router } from 'express'
import { validate } from '../middleware/validate.js'
import { clubSchema } from '../schemas/club.schema.js'

import {
    getAllClubs,
    getClubById,
    createClub,
    updateClub,
    deleteClub,
    getClubMembers
} from '../controllers/clubs.controller.js'

const router = Router()

router.get('/', getAllClubs);
router.get('/:id', getClubById);
router.get('/:id/members', getClubMembers);
router.post('/', validate(clubSchema),createClub);
router.put('/:id', validate(clubSchema), updateClub);
router.delete('/:id', deleteClub);

export default router;