import bcrypt from 'bcrypt';
import * as authRepo from '../repositories/auth.repo.js'
import { AppError } from '../utils/AppError.js';
import jwt from 'jsonwebtoken'

const SALT_ROUNDS = 10;

export const register = async(req, res ,next) => {
    try {
        const {name, email, password, club_id} = req.body;

        const existingMember = await authRepo.findByEmail(email);
        if (existingMember) {
            throw new AppError('Email already exists', 409);
        }

        const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
        const newMember = await authRepo.createMember({
            name,
            email,
            password_hash,
            club_id
        })

        res.status(201).json({
            message: 'Registered successfully',
            user: newMember
        })
    } catch (err) {
        next(err)
    }
}

export const login = async (req, res, next) => {
    try {
        const {email,password} = req.body;

        const user = await authRepo.findByEmail(email);
        if(!user) {
            throw new AppError('Invalid credentials', 401)
        }

        const isMatch = await bcrypt.compare(password, user.password_hash)
        if(!isMatch) {
            throw new AppError('Invalid credentials', 401);
        }

        const token = jwt.sign(
            { id:user.id},
            process.env.JWT_SECRET,
            {expiresIn: process.env.JWT_EXPIRES_IN}
        );

        res.status(200).json({
            message: 'Login successful',
            token,
            user:{
                id: user.id,
                name: user.name,
                email: user.email,
                club_id: user.club_id
            }
        });
   } catch (err) {
    next(err);
   }
}

export const getMe = async (req, res, next) => {
    try {
        const user = await authRepo.findById(req.user.id);
        if(!user){
            throw new AppError('User not found', 404)
        }

        res.status(200).json({user});
    } catch (err) {
        next(err)
    }
}

