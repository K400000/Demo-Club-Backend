import bcrypt from 'bcrypt';
import * as authRepo from '../repositories/auth.repo.js'
import { AppError } from '../utils/AppError.js';
import jwt from 'jsonwebtoken'
import {
    generateAccessToken,
    generateRefreshToken,
    accessCookieOptions,
    refreshCookieOptions,
} from '../lib/token.js'
import * as tokenRepo from '../repositories/token.repo.js'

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
            club_id,
            role: 'MEMBER',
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

        const member = await authRepo.findByEmailWithPassword(email);
        if(!member) {
            throw new AppError('Invalid credentials', 401)
        }

        const isMatch = await bcrypt.compare(password, member.password_hash)
        if(!isMatch) {
            throw new AppError('Invalid credentials', 401);
        }

        const payload = { id: member.id, role: member.role };
        const accessToken = generateAccessToken(payload);
        const refreshToken = generateRefreshToken(payload);

        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await tokenRepo.createRefreshToken({
            token: refreshToken,
            memberId: member.id,
            expiresAt,
        });

        res.cookie('access_token', accessToken, accessCookieOptions);
        res.cookie('refresh_token', refreshToken, refreshCookieOptions);

        const { password_hash, ...safeMember} = member;

        res.status(200).json({
            message: 'Login successful',
            data: safeMember
        });
   } catch (err) {
    next(err);
   }
}

const clearAuthCookies = (res) => {
    const { maxAge: accessMaxAge, ...clearAccess } = accessCookieOptions;
    const { maxAge: refreshMaxAge, ...clearRefresh} = refreshCookieOptions;

    res.clearCookie('access_token', clearAccess);
    res.clearCookie('refresh_token', clearRefresh);
}


export const logout = async (req, res, next) => {
    try {
        const refreshToken = req.cookies?.refresh_token;
        if (refreshToken) {
            await tokenRepo.revokeRefreshToken(refreshToken);
        }

        clearAuthCookies(res);

        res.status(200).json({message: 'Logged out successfully'});
    } catch (err) {
        next(err);
    }
}

export const logoutAll = async (req, res, next) => {
    try {
        await tokenRepo.revokeAllMemberTokens(req.user.id);

        clearAuthCookies(res);

        return res.status(200).json({message: 'Logged out from all devices successfully'})
    } catch(err) {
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

export const refresh = async(req, res, next) => {
    try {
        const oldRefreshToken = req.cookies?.refresh_token;
        if(!oldRefreshToken) {
            throw new AppError('Unauthorized: Refresh token missing', 401);
        }
        let decoded;
        try {
            decoded = jwt.verify(oldRefreshToken, process.env.JWT_REFRESH_SECRET);
        } catch (err) {
            throw new AppError('Unauthorized: Invalid or expired refresh token', 401);
        }

        const storedToken = await tokenRepo.findRefreshToken(oldRefreshToken);
        if(!storedToken) {
            throw new AppError('Unauthorized: Refresh token not recognized', 401);
        }

        if (!decoded || typeof decoded !== 'object' || decoded.id !== storedToken.member_id) {
            throw new AppError('Unauthorized: Refresh token does not match stored session', 401);
        }

        if(storedToken.is_revoked) {
            await tokenRepo.revokeAllMemberTokens(storedToken.member_id);
            throw new AppError('Security alert: Refresh token reuse detected. Please login again.', 401)
        }

        if(new Date() > storedToken.expires_at)  {
            throw new AppError('Unauthorized: Refresh token expired', 401);
        }

        const member = storedToken.member;
        if (!member) {
            throw new AppError('Unauthorized: Member not found for refresh token', 401);
        }

        await tokenRepo.revokeRefreshToken(oldRefreshToken);

        const payload = { id: member.id, role: member.role };
        const newAccessToken = generateAccessToken(payload);
        const newRefreshToken = generateRefreshToken(payload);

        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await tokenRepo.createRefreshToken({
            token: newRefreshToken,
            memberId: member.id,
            expiresAt,
        })

        res.cookie('access_token', newAccessToken, accessCookieOptions);
        res.cookie('refresh_token', newRefreshToken, refreshCookieOptions);

        res.status(200).json({
            message: 'Token refreshed successfully',
            data: {
                id: member.id,
                email: member.email,
                name: member.name,
                role: member.role,
                club_id: member.club_id,
            },
        });

    } catch(err) {
        next(err)
    }
}