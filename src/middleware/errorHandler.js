import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';
import multer from 'multer';
import { logger } from '../lib/logger.js'

export const errorHandler = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if(err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                err: 'File too large. Maximum allowed size is 2MB',
            });
        }
        return res.status(400).json({
            err: `Upload error: ${err.message}`
        })
    }
    if(err instanceof ZodError) {
        return res.status(400).json({
            error: 'Validation failed',
            details: err.issues.map((issue) => ({
                field: issue.path.join('.'),
                message: issue.message
            }))
        })
    }

    if(err instanceof AppError) {
        return res.status(err.statusCode).json({
            err: err.message
        })
    }
    
    if (err.isOperational) {
        return res.status(err.statusCode).json({
            err: err.message
        })
    }
    // PostgreSQL ERROR
    if (err.code === '23505') {
        return res.status(409).json({ error: 'Duplicate data already exists'})
    }
    if (err.code === '23503') {
    return res.status(400).json({ error: 'Invalid reference ID (Foreign key violation)' });
    }
    if (err.code === '22P02' || err.code === '22007' || err.code === '22008') {
        return res.status(400).json({ error: 'Invalid input format' });
    }
    if (err.code === 'P2025') {
        return res.status(404).json({ error: 'Record not found'})
    }
    if (err.code === 'P2002') {
        return res.status(409).json({ error: 'Duplicate value already exists'})
    }

    // JWT Error
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
        return res.status(401).json({error: 'Unauthorized'})
    }

    console.error('UNHANDLED ERROR: ', err);
    return res.status(500).json({
        error: 'Internal server error'
    })

    logger.error({
        err,
        method: req.method,
        url: req.isOperationalUrl,
    },
     'Unhandled Server Error'
    );
    return res.status(500).json({
        err: 'Internal Server Error'
    })
}   
