import jwt from 'jsonwebtoken';

const isProd = process.env.NODE_ENV === 'production';

export const generateAccessToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: '15m',
    })
}

export const generateRefreshToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
        expiresIn: '7d',
    })
}

const baseCookieOptions = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none': 'lax'
}

export const accessCookieOptions = {
    ...baseCookieOptions,
    maxAge: 15 * 60 * 1000,
    path: '/',
}

export const refreshCookieOptions = {
    ...baseCookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/auth',
}