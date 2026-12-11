import prisma from '../lib/prisma.js';

export const createRefreshToken = async ({ token, memberId, expiresAt}) => {
    return await prisma.refreshToken.create({
        data: {
            token,
            member_id: memberId,
            expires_at: expiresAt,
        },
    });
}

export const findRefreshToken = async (token) => {
    return await prisma.refreshToken.findUnique({
        where: { token },
        include: {
            member: {
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true
                }
            }
        }
    })
}

export const revokeRefreshToken = async (token) => {
    return await prisma.refreshToken.updateMany({
        where: {token},
        data: {is_revoked: true}
    })
}

export const revokeAllMemberTokens = async (memberId) => {
    return await prisma.refreshToken.updateMany({
        where: {
            member_id: memberId,
            is_revoked: false,
        },
        data: { is_revoked: true }
    })
}