import { describe } from 'zod/v4/core';
import pool from '../db.js';
import prisma from '../lib/prisma.js'
import { number } from 'zod';

const SORT_COLUMNS = {
  id: 'id',
  name: 'name',
};

// export const findAll = async ({ search, sort, order, skip, take }) => {
//   const values = [];
//   const conditions = [];

//   if (search) {
//     values.push(`%${search}%`);
//     conditions.push(`name ILIKE $${values.length}`);
//   }

//   const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
//   const limitPosition = values.length + 1;
//   const offsetPosition = values.length + 2;

//   const sortColumn = SORT_COLUMNS[sort] || 'id';
//   const sortOrder = order?.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

//   const [clubsResult, countResult] = await Promise.all([
//     pool.query(
//       `SELECT id, name, description
//        FROM clubs ${whereClause}
//        ORDER BY ${sortColumn} ${sortOrder}
//        LIMIT $${limitPosition} OFFSET $${offsetPosition}`,
//       [...values, take, skip]
//     ),
//     pool.query(
//       `SELECT COUNT(*)::int AS total
//        FROM clubs ${whereClause}`,
//       values
//     ),
//   ]);

//   return {
//     data: clubsResult.rows,
//     total: countResult.rows[0].total,
//   };
// };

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

// findById
// export const findById = async(id) => {
//     const result = await pool.query(
//         'SELECT * FROM clubs WHERE id = $1', [id]
//     );
//     return result.rows[0]
// }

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

// create
// export const create = async({name, description}) => {
//     const result = await pool.query(
//         'INSERT INTO clubs (name, description) VALUES ($1, $2) RETURNING *',
//         [name, description || null]
//     )
//     return result.rows[0]
// }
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

// update
// export const update = async(id, {name, description}) => {
//     const result = await pool.query(
//         'UPDATE clubs SET name = $1, description = $2 WHERE id = $3 RETURNING *',
//         [name, description || null, id]
//     );

//     return result.rows[0];
// }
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

// delete
// export const remove = async(id) => {
//     const result = await pool.query(
//         'DELETE FROM clubs WHERE id = $1',
//         [id]
//     );
//     return result.rowCount > 0;
// }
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