import * as clubsRepo from '../repositories/clubs.repo.js';
import { AppError } from '../utils/AppError.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';
import fs from 'fs/promises';
import path from 'path';
import { getCache, setCache, deleteCache, deleteCacheByPattern } from '../config/redis.js';

const invalidateClubsCache = async (clubId = null) => {
    await deleteCacheByPattern('clubs:list:*');
    if (clubId) {
        await deleteCache(`clubs:detail:${clubId}`);
    }
};

export const findAll = async (req, res, next) => {
    try {
        const { search, sort, order } = req.query;
        const { page, limit, skip, take } = parsePagination(req.query);

        // สร้าง Key ตามพารามิเตอร์ทั้งหมด ป้องกันข้อมูลคนละหน้าหรือคำค้นหาทับกัน
        const cacheKey = `clubs:list:${JSON.stringify({ search, sort, order, page, limit })}`;

        const cachedData = await getCache(cacheKey);
        if (cachedData) {
            req.log.info({ cacheKey }, 'Cache HIT');
            res.set('X-Cache', 'HIT');
            return res.status(200).json(cachedData);
        }

        req.log.info({ cacheKey }, 'Cache MISS');
        const { data, total } = await clubsRepo.findAll({ search, sort, order, skip, take });
        const responseBody = {
            data,
            meta: buildPaginationMeta({ page, limit, total })
        };

        await setCache(cacheKey, responseBody, 60);

        res.set('X-Cache', 'MISS');
        res.status(200).json(responseBody);
    } catch (err) {
        next(err);
    }
};

export const findById = async (req, res, next) => {
    try {
        const cacheKey = `clubs:detail:${req.params.id}`;

        const cachedClub = await getCache(cacheKey);
        if (cachedClub) {
            req.log.info({ cacheKey }, 'Cache HIT');
            res.set('X-Cache', 'HIT');
            return res.status(200).json(cachedClub);
        }

        req.log.info({ cacheKey }, 'Cache MISS');
        const club = await clubsRepo.findById(req.params.id);
        if (!club) {
            throw new AppError('Club not found', 404);
        }

        await setCache(cacheKey, club, 60);

        res.set('X-Cache', 'MISS');
        res.status(200).json(club);
    } catch (err) {
        next(err);
    }
};

export const create = async (req, res, next) => {
    try {
        const newClub = await clubsRepo.create(req.body);
        await invalidateClubsCache();
        res.status(201).json(newClub);
    } catch (err) {
        next(err);
    }
};

export const update = async (req, res, next) => {
    try {
        const updatedClub = await clubsRepo.update(req.params.id, req.body);
        if (!updatedClub) {
            throw new AppError('Club not found', 404);
        }
        await invalidateClubsCache(req.params.id);
        res.status(200).json(updatedClub);
    } catch (err) {
        next(err);
    }
};

export const remove = async (req, res, next) => {
    try {
        const deleted = await clubsRepo.remove(req.params.id);
        if(!deleted){
            throw new AppError('Club not found', 404);
        }
        await invalidateClubsCache(req.params.id);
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
        await invalidateClubsCache(id);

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