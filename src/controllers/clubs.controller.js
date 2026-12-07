import * as clubsRepo from '../repositories/clubs.repo.js';
import { AppError } from '../utils/AppError.js';

export const getAllClubs = async (req, res, next) => {
    try {
        const { search } = req.query
        const clubs = await clubsRepo.findAll(search);
        res.status(200).json(clubs);
    } catch (err) {
        next(err);
    }
}

export const getClubById = async (req, res, next) => {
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

export const createClub = async (req, res, next) => {
    try {
        const { name, description } = req.body;
        if(!name || !name.trim()) {
            throw new AppError('Name is required', 400);
        }
        const newClub = await clubsRepo.create({name: name.trim(), description});
        res.status(201).json(newClub);
    } catch (err) {
        next(err);
    }
}

export const updateClub = async (req, res, next) => {
    try {
        const {name, description} = req.body;
        if(!name || !name.trim()) {
            throw new AppError('Name is required', 400);
        }

        const updatedClub = await clubsRepo.update(req.params.id, {name: name.trim(), description})
        
        if(!updatedClub) {
            throw new AppError('Club not found', 404);
        }
        res.status(200).json(updatedClub);
    } catch (err) {
        next(err);
    }
}

export const deleteClub = async (req, res, next) => {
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

export const getClubMembers = async (req, res, next) => {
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