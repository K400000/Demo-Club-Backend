import { describe } from 'zod/v4/core';
import pool from '../db.js';
import prisma from '../lib/prisma.js'
import { number } from 'zod';

const SORT_COLUMNS = {
  id: 'id',
  name: 'name',
};

export const findAll = async ({ search, sort, order, skip, take }) => {
    const where = search
    ? {
        name: {
            contains: search,
            mode: 'insensitive',
        },
    }
    : {};

    const sortColumn = SORT_COLUMNS[sort] || 'id';
    const sortOrder = order?.toLowerCase() === 'desc' ? 'desc' : 'asc';

    const [data, total] = await Promise.all([
        prisma.clubs.findMany({
            where,
            select: {
                id: true,
                name: true,
                description: true
            },
            orderBy: { [sortColumn]: sortOrder },
            skip,
            take,
        }),
        prisma.clubs.count({ where }),
    ]);
    return { data, total}
}

export const findById = async(id) => {
    return prisma.clubs.findUnique({
        where: { id: Number(id)},
        select: {
            id: true,
            name: true,
            description: true
        }
    })
}

export const create = async({name, description}) => {
    return prisma.clubs.create({
        data: {name, description},
        select: {
            id: true,
            name: true,
            description: true
        }
    })
}

export const update = async(id, {name, description}) => {
    return prisma.clubs.update({
        where: {id: Number(id)},
        data: {name, description},
        select: {
            id: true,
            name: true,
            description: true
        }
    })
}

export const remove = async(id) => {
    return prisma.clubs.delete({
        where: {id: Number(id)}
    })
}

// findmemberbyclubId
export const findMembersByClubId = async (clubId) => {
    const result = await pool.query(
        `SELECT m.id, m.name, m.email, c.name AS club_name
        FROM members m
        INNER JOIN clubs c ON m.club_id = c.id
        WHERE m.club_id =$1
        ORDER BY m.id ASC`,
        [clubId]
    );
    return result.rows[0];
}

export const findEventsByClubId = async (clubId) => {
  const result = await pool.query(
    'SELECT id, title, date FROM events WHERE club_id = $1 ORDER BY date ASC',
    [clubId]
  );
  return result.rows;
};

export const updateClubLogo = async (id, logoUrl) => {
    return await prisma.clubs.update({
        where: { id: Number(id) },
        data: { logo_url: logoUrl },
        select: {
            id: true,
            name: true,
            description: true,
            logo_url: true
        }
    })
}

export const findClubById = async (id) => {
  return await prisma.clubs.findUnique({
    where: { id: Number(id) },
    select: {
      id: true,
      name: true,
      description: true,
      logo_url: true,
    },
  });
};