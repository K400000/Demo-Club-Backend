import rateLimit from 'express-rate-limit';

export const loginLimiter = rateLimit({
    windowsMs: 60 * 1000, // 60000ms , 1m
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        error: 'Too many login attemps, please try again after 1 minute'
    }
})