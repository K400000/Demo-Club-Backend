import * as clubsRepo from '../repositories/clubs.repo.js';

export const getAllClubs = async (req, res) => {
    try {
        const { search } = req.query
        const clubs = await clubsRepo.findAll(search);
        res.status(200).json(clubs);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

export const getClubById = async (req, res) => {
    try {
        const club = await clubsRepo.findById(req.params.id);
        if (!club) {
            return res.status(404).json({message: 'Club not found'});
        }
        res.status(200).json(club);
    } catch (err) {
        res.status(500).json({message: err.message})
    }
}

export const createClub = async (req, res) => {
    try {
        const { name, description } = req.body;
        if(!name || !name.trim()) {
            return res.status(400).json({ message: 'Name is required'});
        }
        const newClub = await clubsRepo.create({name: name.trim(), description});
        res.status(201).json(newClub);
    } catch (err) {
        if(err.code === '23505'){
            return res.status(409).json({message: 'Club name already exists'});
        }
        res.status(500).json({message: err.message});
    }
}

export const updateClub = async (req, res) => {
    try {
        const {name, description} = req.body;
        if(!name || !name.trim()) {
            return res.status(400).json({message: 'Name is required'});
        }

        const updatedClub = await clubsRepo.update(req.params.id, {name: name.trim(), description})
        
        if(!updatedClub) {
            return res.status(404).json({message: 'Club not found'})
        }
        res.status(200).json(updatedClub);
    } catch (err) {
        if (err.code === '23505'){
            return res.status(409).json({message: 'Club name already exists'});
        }
        res.status(500).json({message: err.message});
    }
}

export const deleteClub = async (req, res) => {
    try {
        const deleted = await clubsRepo.remove(req.params.id);
        if(!deleted){
            return res.status(404).json({message: 'Club not found'});
        }
        res.status(204).send();
    } catch (err) {
        res.status(500).json({message: err.message});
    }
};

export const getClubMembers = async (req, res) => {
    try {
        const clubId = req.params.id;

        const club = await clubsRepo.findById(clubId);
        if(!club) {
            return res.status(404).json({message: 'Club not found'});
        }
        
        const members = await clubsRepo.findMembersByClubId(clubId);
        res.status(200).json({
            club: club.name,
            totalMembers: members.length,
            members
        });
    } catch (err) {
        res.status(500).json({message: err.message});
    }
};