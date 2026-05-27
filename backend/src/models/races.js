const db = require('../config/database');

const Race = {
    getAll: async () => {
        const [rows] = await db.query('SELECT * FROM races');
        return rows;
    },
    findById: async (id) => {
        const [rows] = await db.query('SELECT * FROM races WHERE id = ?', [id]);
        return rows[0];
    }
};

module.exports = Race;