import pool from '../db.js';

// find or searching
export const findAll = async (search) => {
    if(search) {
        const result = await pool.query(
            'SELECT * FROM clubs WHERE name ILIKE $1 OR description ILIKE $1 ORDER BY id ASC',
            [`%${search}`]
        );
        return result.rows;
    }
    
    const result = await pool.query('SELECT * FROM clubs ORDER BY id ASC');
    return result.rows;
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