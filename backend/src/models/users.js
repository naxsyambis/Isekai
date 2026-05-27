const db = require('../config/database');

const User = {
    create: async (username, email, password, role) => {
        const [result] = await db.query(
            'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
            [username, email, password, role]
        );
        return result.insertId;
    },
    findByEmail: async (email) => {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0];
    },
    findById: async (id) => {
        const [rows] = await db.query('SELECT id, username, email, role FROM users WHERE id = ?', [id]);
        return rows[0];
    }
};

module.exports = User;