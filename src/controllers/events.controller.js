import * as eventsRepo from '../repositories/events.repo.js';

export const getAllEvents = async (req, res) => {
  try {
    const events = await eventsRepo.findAll(req.query.search);
    res.status(200).json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getEventById = async (req, res) => {
  try {
    const event = await eventsRepo.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.status(200).json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createEvent = async (req, res) => {
  try {
    const { club_id, title, date } = req.body;
    if (!club_id || !title?.trim() || !date) {
      return res.status(400).json({ message: 'club_id, title, and date (YYYY-MM-DD) are required' });
    }

    const newEvent = await eventsRepo.create({
      club_id,
      title: title.trim(),
      date,
    });
    res.status(201).json(newEvent);
  } catch (err) {
    if (err.code === '23503') return res.status(400).json({ message: 'Invalid club_id: club does not exist' });
    if (err.code === '22007' || err.code === '22008') return res.status(400).json({ message: 'Invalid date format (use YYYY-MM-DD)' });
    res.status(500).json({ message: err.message });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const { club_id, title, date } = req.body;
    if (!club_id || !title?.trim() || !date) {
      return res.status(400).json({ message: 'club_id, title, and date (YYYY-MM-DD) are required' });
    }

    const updated = await eventsRepo.update(req.params.id, {
      club_id,
      title: title.trim(),
      date,
    });
    if (!updated) return res.status(404).json({ message: 'Event not found' });
    res.status(200).json(updated);
  } catch (err) {
    if (err.code === '23503') return res.status(400).json({ message: 'Invalid club_id: club does not exist' });
    if (err.code === '22007' || err.code === '22008') return res.status(400).json({ message: 'Invalid date format (use YYYY-MM-DD)' });
    res.status(500).json({ message: err.message });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const deleted = await eventsRepo.remove(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Event not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};