const db = require('../config/database');

const ActiveBuff = {
    addBuff: async (characterId, rewardId, durationMinutes) => {
        const expiresAt = new Date(Date.now() + durationMinutes * 60000);
        return await db.query(
            'INSERT INTO active_buffs (character_id, gacha_reward_id, expires_at) VALUES (?, ?, ?)',
            [characterId, rewardId, expiresAt]
        );
    },
    getActiveBonus: async (characterId) => {
        // Mengambil semua multiplier berkah dewa gacha spin wheel yang masa berlakunya belum kadaluwarsa
        const [rows] = await db.query(
            `SELECT SUM(gr.multiplier_bonus - 1.0) as gacha_bonus 
             FROM active_buffs ab 
             JOIN gacha_rewards gr ON ab.gacha_reward_id = gr.id 
             WHERE ab.character_id = ? AND ab.expires_at > NOW()`, [characterId]
        );
        return parseFloat(rows[0].gacha_bonus || 0);
    }
};

module.exports = ActiveBuff;