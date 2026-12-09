import * as membersRepo from '../repositories/members.repo.js'
import { AppError } from '../utils/AppError.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

export const findAll = async(req, res, next) => {
    try {
        const { search, q, club_id, sort, order } = req.query;
        const { page, limit, skip, take } = parsePagination(req.query);
        const { data, total } = await membersRepo.findAll({
            search: search || q,
            clubId: club_id,
            sort,
            order,
            skip,
            take
        });
        res.status(200).json({
            data,
            meta: buildPaginationMeta({ page, limit, total })
        });
    } catch (err) {
        next(err);
    }
}

export const findById = async (req, res, next) => {
    try {
        const member = await membersRepo.findById(req.params.id);
        if(!member) {
            throw new AppError('Member not found', 404);
        }
        res.status(200).json(member);
    } catch (err) {
        next(err);
    }
}

export const create = async (req, res, next) => {
    try {
        const {name, email, password_hash, club_id} = req.body
        if(!name?.trim() || !email?.trim() || !password_hash || !club_id ) {
            throw new AppError('name, email, password_hash and club_id are required', 400);
        }

        const newMember = await membersRepo.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            passwordHash: password_hash,
            clubId: club_id
        })
        res.status(201).json(newMember);
    } catch (err) {
        next(err);
    }
}

export const update = async (req, res, next) => {
    try {
        const { name, email, club_id} = req.body
        if(!name?.trim() || !email?.trim() || !club_id) {
            throw new AppError('name, email, and club_id are required', 400);
        }

        const updated = await membersRepo.update(req.params.id, {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            clubId: club_id
        });
        if(!updated) {
            throw new AppError('Member not found', 404);
        }
        res.status(200).json(updated)
    } catch (err) {
        next(err);
    }
}

export const remove = async (req, res, next) => {
    try {
        const deleted = await membersRepo.remove(req.params.id);
        if(!deleted) {
            throw new AppError('Member not found', 404);
        }
        res.status(204).send();
    } catch (err) {
        next(err);
    }
};