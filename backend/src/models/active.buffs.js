const db = require('../config/database');

const ActiveBuff = {
    add: async (charId, rewardId, duration) => {
        const expiry = new Date(Date.now() + duration * 60000);
        return await db.query(
            'INSERT INTO active_buffs (character_id, gacha_reward_id, expires_at) VALUES (?, ?, ?)',
            [charId, rewardId, expiry]
        );
    },
    getActiveBonus: async (charId) => {
        const [rows] = await db.query(
            'SELECT SUM(multiplier_bonus - 1) as bonus FROM active_buffs ab JOIN gacha_rewards gr ON ab.gacha_reward_id = gr.id WHERE ab.character_id = ? AND ab.expires_at > NOW()',
            [charId]
        );
        return parseFloat(rows[0].bonus || 0);
    }
};
module.exports = ActiveBuff;