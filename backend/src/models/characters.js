const db = require('../config/database');

const Character = {
    findByUserId: async (userId) => {
        const [rows] = await db.query(
            `SELECT c.*, r.race_name 
             FROM characters c 
             JOIN r.races r ON c.race_id = r.id 
             WHERE c.user_id = ?`, [userId]
        );
        return rows[0];
    },

    findById: async (id) => {
        const [rows] = await db.query('SELECT * FROM characters WHERE id = ?', [id]);
        return rows[0];
    },

    create: async (userId, characterName, raceId) => {
        const [result] = await db.query(
            'INSERT INTO characters (user_id, character_name, race_id) VALUES (?, ?, ?)',
            [userId, characterName, raceId]
        );
        return result.insertId;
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
    },

    reduceGold: async (id, amount) => {
        return await db.query('UPDATE characters SET gold = gold - ? WHERE id = ?', [amount, id]);
    },

    getEquippedAvatar: async (characterId) => {
        const [rows] = await db.query(
            `SELECT al.layer_type, al.asset_name, al.image_url 
             FROM character_avatar ca
             JOIN avatar_layers al ON ca.avatar_layer_id = al.id
             WHERE ca.character_id = ?`, [characterId]
        );
        return rows;
    }
};

module.exports = Character;