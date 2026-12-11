import jwt from 'jsonwebtoken'
import { AppError } from '../utils/AppError.js'

export const protect = (req, res, next) => {
    try {
        const token = req.cookies?.access_token;

        if(!token) {
            throw new AppError('Unauthorized No token provided', 401);
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (
            !decoded ||
            typeof decoded !== 'object' ||
            typeof decoded.id !== 'number' ||
            typeof decoded.role !== 'string'
        ) {
            throw new AppError('Unauthorized: Invalid token payload', 401);
        }
        req.user = { id: decoded.id, role: decoded.role };

        next();
    } catch(err) {
        if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
            return next(new AppError('Unauthorized: Invalid or expired token', 401));
        }
        next(err)
    }
}

export const authorize = (...allowedRoles) => {
    return ( req, res, next ) => {
        if(!req.user) {
            return next(new AppError('Unauthorized: User not authenticated', 401));
        }
        if(!allowedRoles.includes(req.user.role)) {
            return next (
                new AppError(`Forbidden: Role '${req.user.role}' is not allowed to access this resource`, 403)
            )
        }
        next();
    }
}

export const authMiddleware = protect;