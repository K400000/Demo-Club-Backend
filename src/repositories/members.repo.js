import pool from '../db.js';

const SAFE_COLUMNS = 'id, name, email, club_id';

export const findAll = async ({ search, skip, take }) => {
    const values = [];
    const conditions = [];

    if (search) {
        values.push(`%${search}%`);
        conditions.push(`name ILIKE $1 OR email ILIKE $1`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const pageValues = [...values, take, skip];
    const limitPosition = values.length + 1;
    const offsetPosition = values.length + 2;

    const [membersResult, countResult] = await Promise.all([
        pool.query(
            `SELECT ${SAFE_COLUMNS}
            FROM members
            ${whereClause}
            ORDER BY id ASC
            LIMIT $${limitPosition} OFFSET $${offsetPosition}`,
            pageValues
        ),
        pool.query(
            `SELECT COUNT(*)::int AS total
            FROM members
            ${whereClause}`,
            values
        )
    ]);

    return {
        data: membersResult.rows,
        total: countResult.rows[0].total
    };
}

export const findById = async (id) => {
    const result = await pool.query(
        `SELECT ${SAFE_COLUMNS}
        FROM members m
        INNER JOIN clubs c ON m.club_id = c.id
        WHERE m.id = $1`,
        [id]
    );
    return result.rows[0];
};

export const create = async ({name, email, password_hash, club_id}) => {
    const result = await pool.query(
        `INSERT INTO members (name, email, password_hash, club_id)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, email, club_id`,
        [name, email, password_hash, club_id]
    );
    return result.rows[0]
}

export const update = async(id, { name, email, club_id}) => {
    const result = await pool.query(
        `UPDATE members
        SET name = $1, email = $2, club_id = $3
        WHERE id = $4
        RETURNING id, name, email, club_id`,
        [name, email, club_id, id]
    );
    return result.rows[0]
};

export const remove = async(id) => {
    const result = await pool.query(`DELETE FROM members WHERE id = $1`, [id]);
    return result.rowCount > 0;
}