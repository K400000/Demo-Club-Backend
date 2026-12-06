import pool from '../db.js';

const SAFE_COLUMNS = 'm.id, m.name, m.email, m.club_id, c.name AS club_name';

export const findAll = async (search) => {
    if(search) {
        const result = await pool.query(
            `SELECT ${SAFE_COLUMNS}
            FROM members m
            INNER JOIN clubs c ON m.club_id = c.id
            WHERE m.name ILIKE $1 OR m.email ILIKE $1
            ORDER BY m.id ASC`,
            [`%${search}`]
        )
        return result.rows;
    };

    const result = await pool.query(
        `SELECT ${SAFE_COLUMNS}
        FROM members m
        INNER JOIN clubs c ON m.club_id = c.id
        ORDER BY m.id ASC`
    );
    return result.rows;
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