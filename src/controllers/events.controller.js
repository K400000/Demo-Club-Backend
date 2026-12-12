import * as eventsRepo from '../repositories/events.repo.js';
import { AppError } from '../utils/AppError.js';
import { register } from './auth.controller.js';

export const getAllEvents = async (req, res, next) => {
  try {
    const events = await eventsRepo.findAll(req.query.search);
    res.status(200).json(events);
  } catch (err) {
    next(err);
  }
};

export const getEventById = async (req, res, next) => {
  try {
    const event = await eventsRepo.findById(req.params.id);
    if (!event) {
      throw new AppError('Event not found', 404);
    }
    res.status(200).json(event);
  } catch (err) {
    next(err);
  }
};

export const createEvent = async (req, res, next) => {
  try {
    const { club_id, title, date } = req.body;
    if (!club_id || !title?.trim() || !date) {
      throw new AppError('club_id, title, and date (YYYY-MM-DD) are required', 400);
    }

    const newEvent = await eventsRepo.create({
      club_id,
      title: title.trim(),
      date,
    });
    res.status(201).json(newEvent);
  } catch (err) {
    next(err);
  }
};

export const updateEvent = async (req, res, next) => {
  try {
    const { club_id, title, date } = req.body;
    if (!club_id || !title?.trim() || !date) {
      throw new AppError('club_id, title, and date (YYYY-MM-DD) are required', 400);
    }

    const updated = await eventsRepo.update(req.params.id, {
      club_id,
      title: title.trim(),
      date,
    });
    if (!updated) {
      throw new AppError('Event not found', 404);
    }
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
};

export const deleteEvent = async (req, res, next) => {
  try {
    const deleted = await eventsRepo.remove(req.params.id);
    if (!deleted) {
      throw new AppError('Event not found', 404);
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

export const registerForEvent = async (req, res, next) => {
  try {
    const {id} = req.params;
    const memberId = req.user?.id ?? req.user?.userId ?? req.user?.memberId ?? req.user?.member_id ?? req.user?.sub;

    if(!memberId) {
      throw new AppError('Member ID not found in token payload', 401);
    }

    const registration = await eventsRepo.registerMemberToEvent(id,  memberId);

    res.status(201).json({
      message: 'Registered for event successfully',
      data: registration,
    });
  } catch(err) {
    next(err)
  }
}