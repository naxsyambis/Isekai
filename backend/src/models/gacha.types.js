const db = require('../config/database');

const GachaType = {
    getAll: async () => {
        const [rows] = await db.query('SELECT * FROM gacha_reward_types');
        return rows;
    }
};

module.exports = GachaType;