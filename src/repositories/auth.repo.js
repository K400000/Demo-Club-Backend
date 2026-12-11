import prisma from '../lib/prisma.js'

const LOGIN_MEMBER_SELECT = {
    id: true,
    email: true,
    name: true,
    password_hash: true,
    role: true,
    club_id: true,
}

const SAFE_MEMBER_SELECT = {
    id: true,
    email: true,
    name: true,
    role: true,
    club_id: true,
}

export const findByEmail = async (email) => {
    return prisma.members.findUnique({
        where: { email },
        select: { id: true },
    })
}

export const findByEmailWithPassword = async (email) => {
    return prisma.members.findUnique({
        where: { email },
        select: LOGIN_MEMBER_SELECT,
    })
}

export const findById = async (id) => {
    return prisma.members.findUnique({
        where: { id: Number(id) },
        select: SAFE_MEMBER_SELECT,
    })
}

export const createMember = async ({ name, email, password_hash, club_id, role = 'MEMBER' }) => {
    return prisma.members.create({
        data: {
            name,
            email,
            password_hash,
            role,
            club_id: Number(club_id),
        },
        select: SAFE_MEMBER_SELECT,
    })
}