import multer from 'multer';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js'; // เช็ก path ให้ตรงกับโปรเจกต์นาย
import { logger } from '../lib/logger.js';

export const errorHandler = (err, req, res, next) => {
  console.error('ACTUAL ERROR:', err);
  const log = req.log || logger;

  // 1. Multer Upload Error (400)
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'File too large. Maximum allowed size is 2MB',
        requestId: req.id,
      });
    }
    return res.status(400).json({
      error: `Upload error: ${err.message}`,
      requestId: req.id,
    });
  }

  // 2. Zod Validation Error (400)
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
      requestId: req.id,
    });
  }

  // 3. Operational / AppError (4xx)
  if (err instanceof AppError || err.isOperational) {
    log.warn({ statusCode: err.statusCode, requestId: req.id }, err.message);
    return res.status(err.statusCode).json({
      error: err.message,
      requestId: req.id,
    });
  }

  // 4. PostgreSQL & Prisma Errors
  if (err.code === '23505' || err.code === 'P2002') {
    return res.status(409).json({
      error: 'Duplicate data already exists',
      requestId: req.id,
    });
  }
  if (err.code === '23503' || err.code === 'P2003') {
    return res.status(400).json({
      error: 'Invalid reference ID (Foreign key violation)',
      requestId: req.id,
    });
  }
  if (err.code === '22P02' || err.code === '22007' || err.code === '22008') {
    return res.status(400).json({
      error: 'Invalid input format',
      requestId: req.id,
    });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({
      error: 'Record not found',
      requestId: req.id,
    });
  }

  // 5. JWT Error (401)
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'Unauthorized',
      requestId: req.id,
    });
  }

  // 6. Unhandled / System Error (500) -> ลบ console.error ออก ใช้ Pino เก็บเต็มรูปแบบ
  log.error(
    {
      err,
      requestId: req.id,
      method: req.method,
      url: req.originalUrl,
    },
    'Unhandled Server Error'
  );

  return res.status(500).json({
    error: 'Internal Server Error',
    requestId: req.id,
  });
};