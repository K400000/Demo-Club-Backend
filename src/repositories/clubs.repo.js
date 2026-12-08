import pool from '../db.js';

// find or searching
export const findAll = async ({ search, skip, take }) => {
    const values = [];
    const conditions = [];

    if (search) {
        values.push(`%${search}%`);
        conditions.push('name ILIKE $1 OR description ILIKE $1');
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const pageValues = [...values, take, skip];
    const limitPosition = values.length + 1;
    const offsetPosition = values.length + 2;

    const [clubsResult, countResult] = await Promise.all([
        pool.query(
            `SELECT id, name, description
            FROM clubs
            ${whereClause}
            ORDER BY id ASC
            LIMIT $${limitPosition} OFFSET $${offsetPosition}`,
            pageValues
        ),
        pool.query(
            `SELECT COUNT(*)::int AS total
            FROM clubs
            ${whereClause}`,
            values
        )
    ]);

    return {
        data: clubsResult.rows,
        total: countResult.rows[0].total
    }
}

// findById
export const findById = async(id) => {
    const result = await pool.query(
        'SELECT * FROM clubs WHERE id = $1', [id]
    );
    return result.rows[0]
}

// create
export const create = async({name, description}) => {
    const result = await pool.query(
        'INSERT INTO clubs (name, description) VALUES ($1, $2) RETURNING *',
        [name, description || null]
    )
    return result.rows[0]
}

// update
export const update = async(id, {name, description}) => {
    const result = await pool.query(
        'UPDATE clubs SET name = $1, description = $2 WHERE id = $3 RETURNING *',
        [name, description || null, id]
    );

    return result.rows[0];
}

// delete
export const remove = async(id) => {
    const result = await pool.query(
        'DELETE FROM clubs WHERE id = $1',
        [id]
    );
    return result.rowCount > 0;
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