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

router.get('/', findAll);
router.get('/:id', findById);
router.get('/:id/members', findMembersByClubId);
router.get('/:id/events', findEventsByClubId);
router.post('/', protect, authorize('ADMIN') ,authMiddleware, validate(clubSchema),create);
router.post('/:id/logo', protect, authorize('ADMIN'), uploadClubLogo.single('logo'), uploadLogo);
router.put('/:id', protect, authorize('ADMIN'), authMiddleware, validate(clubSchema), update);
router.delete('/:id', protect, authorize('ADMIN'), authMiddleware,remove);

export default router;