import * as membersRepo from '../repositories/members.repo.js'

export const getAllMembers = async(req, res) => {
    try {
        const members = await membersRepo.findAll(req.query.search);
        res.status(200).json(members);
    } catch (err) {
        res.status(500).json({message: err.message});
    }
}

export const getMemberById = async (req, res) => {
    try {
        const member = await membersRepo.findById(req.params.id);
        if(!member) return res.status(404).json({ message: 'Member not found'});
    } catch (err) {
        res.status(500).json({message: err.message});
    }
}

export const createMember = async (req, res) => {
    try {
        const {name, email, password_hash, club_id} = req.body
        if(!name?.trim() || !email?.trim() || !password_hash || !club_id ) {
            return res.status(400).json({message: 'name, email, password_hash and club_id are required'})
        }

        const newMember = await membersRepo.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password_hash,
            club_id
        })
        res.status(201).json(newMember);
    } catch (err) {
        if(err.code === '23505') return res.status(409).json({message: 'Email already exists'});
        if(err.code === '23503') return res.status(400).json({message: 'Invalid club_id: club does not exist'});
        res.status(500).json({message: err.message});
    }
}

export const updateMember = async (req,res) => {
    try {
        const { name, email, club_id} = req.body
        if(!name?.trim() || !email?.trim() || !club_id) {
            return res.status(400).json({message: 'name, email, and club_id are required' });
        }

        const updated = await membersRepo.update(req.params.id, {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            club_id
        });
        if(!updated) return res.status(404).json({message: 'Member not found'});
        res.status(200).json(updated)
    } catch (err) {
        if(err.code === '23505') return res.status(409).json({message: 'Email already exists'});
        if(err.code === '23503') return res.status(400).json({message: 'Invalid club_id: club does not exist'});
        res.status(500).json({message: err.message});
    }
}

export const deleteMember = async (req, res) => {
    try {
        const deleted = await membersRepo.remove(req.params.id);
        if(!deleted) return res.status(404).json({message: 'Member Not found'});
        res.status(204).send();
    } catch (err) {
        res.status(500).json({message: err.message})
    }
};