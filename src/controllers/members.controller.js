import * as membersRepo from '../repositories/members.repo.js'
import { AppError } from '../utils/AppError.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

export const getAllMembers = async(req, res, next) => {
    try {
        const { page, limit, skip, take } = parsePagination(req.query);
        const { data, total } = await membersRepo.findAll({
            search: req.query.search,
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

export const getMemberById = async (req, res, next) => {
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

export const createMember = async (req, res, next) => {
    try {
        const {name, email, password_hash, club_id} = req.body
        if(!name?.trim() || !email?.trim() || !password_hash || !club_id ) {
            throw new AppError('name, email, password_hash and club_id are required', 400);
        }

        const newMember = await membersRepo.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password_hash,
            club_id
        })
        res.status(201).json(newMember);
    } catch (err) {
        next(err);
    }
}

export const updateMember = async (req, res, next) => {
    try {
        const { name, email, club_id} = req.body
        if(!name?.trim() || !email?.trim() || !club_id) {
            throw new AppError('name, email, and club_id are required', 400);
        }

        const updated = await membersRepo.update(req.params.id, {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            club_id
        });
        if(!updated) {
            throw new AppError('Member not found', 404);
        }
        res.status(200).json(updated)
    } catch (err) {
        next(err);
    }
}

export const deleteMember = async (req, res, next) => {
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