import prisma from '../lib/prisma.js';

const SORT_COLUMNS = {
    id: 'id',
    name: 'name',
    email: 'email'
}

const SAFE_MEMBER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  club_id: true,
  clubs: {
    select: {
      name: true,
    },
  },
};

// export const findAll = async ({ search, clubId, sort, order, skip, take }) => {
//   const conditions = [];
//   const values = [];

//   // 1. Search (ค้นหาชื่อหรืออีเมล แบบไม่สนตัวพิมพ์เล็ก-ใหญ่)
//   if (search) {
//     values.push(`%${search}%`);
//     conditions.push(`(m.name ILIKE $${values.length} OR m.email ILIKE $${values.length})`);
//   }

//   // 2. Filter (กรองเฉพาะชมรมที่ระบุ)
//   if (clubId) {
//     values.push(Number(clubId));
//     conditions.push(`m.club_id = $${values.length}`);
//   }

//   const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

//   // 3. Sort (บังคับผ่าน Whitelist 100%)
//   const sortColumn = SORT_COLUMNS[sort] || 'm.id';
//   const sortOrder = order?.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

//   const [dataRes, countRes] = await Promise.all([
//     pool.query(
//       `SELECT m.id, m.name, m.email, m.club_id, c.name AS club_name
//        FROM members m
//        LEFT JOIN clubs c ON m.club_id = c.id
//        ${whereClause}
//        ORDER BY ${sortColumn} ${sortOrder}
//        LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
//       [...values, take, skip]
//     ),
//     pool.query(`SELECT COUNT(*)::int AS total FROM members m ${whereClause}`, values),
//   ]);

//   return {
//     data: dataRes.rows,
//     total: countRes.rows[0].total,
//   };
// };
export const findAll = async ({ search, clubId, sort, order, skip, take }) => {
  const where = {
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ],
    }),
    ...(clubId && {
      club_id: Number(clubId),
    }),
  };

  const sortColumn = SORT_COLUMNS[sort] || 'id';
  const sortOrder = order?.toLowerCase() === 'desc' ? 'desc' : 'asc';

  const [data, total] = await Promise.all([
    prisma.members.findMany({
      where,
      select: SAFE_MEMBER_SELECT,
      orderBy: { [sortColumn]: sortOrder },
      skip,
      take,
    }),
    prisma.members.count({ where }),
  ]);

  return { data, total };
};

// export const findById = async (id) => {
//     const result = await pool.query(
//         `SELECT ${SAFE_COLUMNS}
//         FROM members m
//         INNER JOIN clubs c ON m.club_id = c.id
//         WHERE m.id = $1`,
//         [id]
//     );
//     return result.rows[0];
// };
export const findById = async (id) => {
  return prisma.members.findUnique({
    where: {id : Number(id)},
    select: SAFE_MEMBER_SELECT
  })
}

// export const create = async ({name, email, password_hash, club_id}) => {
//     const result = await pool.query(
//         `INSERT INTO members (name, email, password_hash, club_id)
//         VALUES ($1, $2, $3, $4)
//         RETURNING id, name, email, club_id`,
//         [name, email, password_hash, club_id]
//     );
//     return result.rows[0]
// }
export const create = async ({name, email, passwordHash, clubId}) => {
  return prisma.members.create({
    data: {
      name,
      email,
      password_hash: passwordHash,
      role: 'MEMBER',
      club_id: Number(clubId),
    },
    select: SAFE_MEMBER_SELECT
  })
}

// export const update = async(id, { name, email, club_id}) => {
//     const result = await pool.query(
//         `UPDATE members
//         SET name = $1, email = $2, club_id = $3
//         WHERE id = $4
//         RETURNING id, name, email, club_id`,
//         [name, email, club_id, id]
//     );
//     return result.rows[0]
// };

export const update = async(id, { name, email, clubId}) => {
  return prisma.members.update({
    where: {id: Number(id)},
    data: {
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email }),
      ...(clubId !== undefined && { club_id: clubId ? Number(clubId): null }),
    },
    select: SAFE_MEMBER_SELECT
  });
}

// export const remove = async(id) => {
//     const result = await pool.query(`DELETE FROM members WHERE id = $1`, [id]);
//     return result.rowCount > 0;
// }
export const remove = async(id) => {
  return prisma.members.delete({
    where: {id: Number(id)},
    select: {id: true}
  });
}