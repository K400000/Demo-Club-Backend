import express from 'express';
import * as eventsController from '../controllers/events.controller.js';
import { validate } from '../middleware/validate.js';
import { eventSchema } from '../schemas/event.schema.js';
import { authMiddleware, protect, authorize } from '../middleware/auth.js';
import { register } from '../controllers/auth.controller.js';

const router = express.Router();

router.get('/', eventsController.getAllEvents);
router.get('/:id', eventsController.getEventById);
router.post('/:id/register', protect, eventsController.registerForEvent)
router.post('/', authMiddleware, validate(eventSchema), eventsController.createEvent);
router.put('/:id', authMiddleware, validate(eventSchema), eventsController.updateEvent);
router.delete('/:id', protect, authorize('ADMIN'), authMiddleware, eventsController.deleteEvent);

export default router;