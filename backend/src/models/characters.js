const db = require('../config/database');

const Character = {
    create: async (userId, characterName, raceId) => {
        const [result] = await db.query(
            'INSERT INTO characters (user_id, character_name, race_id) VALUES (?, ?, ?)',
            [userId, characterName, raceId]
        );
        return result.insertId;
    },
    findById: async (id) => {
        const [rows] = await db.query('SELECT * FROM characters WHERE id = ?', [id]);
        return rows[0];
    },
    findByUserId: async (userId) => {
        const [rows] = await db.query('SELECT * FROM characters WHERE user_id = ?', [userId]);
        return rows[0];
    },
    updateRewards: async (id, goldGained, expGained) => {
        return await db.query(
            'UPDATE characters SET gold = gold + ?, current_exp_guild = current_exp_guild + ? WHERE id = ?',
            [goldGained, expGained, id]
        );
    },
    updateLevelGuild: async (id, newLevel, remainingExp) => {
        return await db.query(
            'UPDATE characters SET guild_level = ?, current_exp_guild = ? WHERE id = ?',
            [newLevel, remainingExp, id]
        );
    },
    updateLevelCharacter: async (id) => {
        return await db.query(
            'UPDATE characters SET current_level_character = current_level_character + 1 WHERE id = ?',
            [id]
        );
    }
};

module.exports = Character;