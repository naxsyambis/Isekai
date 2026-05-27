const db = require('../config/database');

const GachaReward = {
    getRandom: async () => {
        const [rows] = await db.query('SELECT * FROM gacha_rewards ORDER BY RAND() LIMIT 1');
        return rows[0];
    }
};
module.exports = GachaReward;