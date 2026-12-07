import pool from '../db.js'

export const findByEmail = async (email) => {
    const result = await pool.query(
        `SELECT id,name,email,password_hash,club_id
        FROM members
        WHERE email = $1`,
        [email]
    );
    return result.rows[0]
}

export const findById = async (id) => {
    const result = await pool.query(
        `SELECT id, name, email, club_id
        FROM members
        WHERE id = $1`,
        [id]
    );
    return result.rows[0];
}

export const createMember = async ({name, email, password_hash, club_id}) => {
    const result = await pool.query(
        `INSERT INTO members (name, email, password_hash, club_id)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, email, club_id`,
        [name, email, password_hash, club_id]
    );
    return result.rows[0]
}