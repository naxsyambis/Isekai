const db = require('../config/database');

const Item = {
    findById: async (id) => {
        const [rows] = await db.query('SELECT * FROM items WHERE id = ?', [id]);
        return rows[0];
    },
    getAll: async () => {
        const [rows] = await db.query('SELECT * FROM items');
        return rows;
    }
};

module.exports = Item;