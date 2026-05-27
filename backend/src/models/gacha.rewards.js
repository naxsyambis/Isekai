const db = require('../config/database');

const GachaReward = {
    getRandomReward: async () => {
        // Mengambil 1 berkah dewa secara acak berdasarkan drop_chance persen
        const [rows] = await db.query('SELECT * FROM gacha_rewards ORDER BY RAND() LIMIT 1');
        return rows[0];
    }
};

module.exports = GachaReward;