import * as clubsRepo from '../repositories/clubs.repo.js';
import { AppError } from '../utils/AppError.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';
import fs from 'fs/promises';
import path from 'path';

export const findAll = async (req, res, next) => {
    try {
        const { search, sort, order } = req.query
        const { page, limit, skip, take } = parsePagination(req.query);
        const {data, total} = await clubsRepo.findAll({search, sort, order, skip, take});
        res.status(200).json({
            data,
            meta: buildPaginationMeta({page, limit, total})
        });
    } catch (err) {
        next(err);
    }
}

export const findById = async (req, res, next) => {
    try {
        const club = await clubsRepo.findById(req.params.id);
        if (!club) {
            throw new AppError('Club not found', 404);
        }
        res.status(200).json(club);
    } catch (err) {
        next(err);
    }
}

export const create = async (req, res, next) => {
    try {
        const newClub = await clubsRepo.create(req.body);
        res.status(201).json(newClub);
    } catch (err) {
        next(err);
    }
}

export const update = async (req, res, next) => {
    try {
        const updatedClub = await clubsRepo.update(req.params.id, req.body)
        if(!updatedClub) {
            throw new AppError('Club not found', 404);
        }
        res.status(200).json(updatedClub);
    } catch (err) {
        next(err);
    }
}

export const remove = async (req, res, next) => {
    try {
        const deleted = await clubsRepo.remove(req.params.id);
        if(!deleted){
            throw new AppError('Club not found', 404);
        }
        res.status(204).send();
    } catch (err) {
        next(err);
    }
};

export const findMembersByClubId = async (req, res, next) => {
    try {
        const clubId = req.params.id;

        const club = await clubsRepo.findById(clubId);
        if(!club) {
            throw new AppError('Club not found', 404)
        }
        
        const members = await clubsRepo.findMembersByClubId(clubId);
        res.status(200).json({
            club: club.name,
            totalMembers: members.length,
            members
        });
    } catch (err) {
        next(err);
    }
};

export const findEventsByClubId = async (req, res, next) => {
  try {
    const clubId = req.params.id;
    const club = await clubsRepo.findById(clubId);
    if (!club) throw new AppError('Club not found', 404);

    const events = await clubsRepo.findEventsByClubId(clubId);
    res.status(200).json({
      club: club.name,
      totalEvents: events.length,
      events,
    });
  } catch (err) {
    next(err);
  }
};

export const uploadLogo = async (req, res, next) => {
    try {
        const {id} = req.params;

        if(!req.file) {
            throw new AppError('Please uplload an image file (field: logo)', 400);
        }
        
        const existingClub = await clubsRepo.findClubById(id);
        if(!existingClub) {
            await fs.unlink(req.file.path).catch(() => {});
            throw new AppError(`Club with ID ${id} not found`, 404);
        }

        const newLogoUrl = `/uploads/clubs/${req.file.filename}`;

        const updatedClub = await clubsRepo.updateClubLogo(id, newLogoUrl);

        if(existingClub.logo_url) {
            const oldFilePath = path.join(process.cwd(), existingClub.logo_url.replace(/^\//, ''))
            await fs.unlink(oldFilePath).catch(() => {})
        }

        res.status(200).json({
            message: 'Club logo uploaded sucessfully',
            data: updatedClub,
        })
    } catch (err) {
        if(req.file?.path) {
            await fs.unlink(req.file.path).catch(() => {});
        }
        next(err);
    }
}