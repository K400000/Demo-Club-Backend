import jwt from 'jsonwebtoken'
import { AppError } from '../utils/AppError.js'

export const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if(!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new AppError('Unauthorized', 401);
        }

        const token = authHeader.split(' ')[1];
        if(!token) {
            throw new AppError('Unauthorized', 401)
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded
        next();
    } catch(err) {
        next(err)
    }
}