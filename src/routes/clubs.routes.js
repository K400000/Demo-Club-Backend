import { Router } from 'express'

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
router.post('/', createClub);
router.put('/:id', updateClub);
router.delete('/:id', deleteClub);

export default router;