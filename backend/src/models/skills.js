const db = require('../config/database');

const Skill = {
    getAll: async () => {
        const [rows] = await db.query('SELECT * FROM skills');
        return rows;
    },
    findById: async (id) => {
        const [rows] = await db.query('SELECT * FROM skills WHERE id = ?', [id]);
        return rows[0];
    }
};

module.exports = Skill;