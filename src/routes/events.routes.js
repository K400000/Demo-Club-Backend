import express from 'express';
import * as eventsController from '../controllers/events.controller.js';
import { validate } from '../middleware/validate.js';
import { eventSchema } from '../schemas/event.schema.js';

const router = express.Router();

router.get('/', eventsController.getAllEvents);
router.get('/:id', eventsController.getEventById);
router.post('/', validate(eventSchema), eventsController.createEvent);
router.put('/:id', validate(eventSchema), eventsController.updateEvent);
router.delete('/:id', eventsController.deleteEvent);

export default router;