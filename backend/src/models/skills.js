const db = require('../config/database');

const Skill = {
    getAll: async () => {
        const [rows] = await db.query('SELECT * FROM skills');
        return rows;
    },

    addInitialSkill: async (characterId, skillId, rank, multiplier) => {
        return await db.query(
            'INSERT INTO character_skills (character_id, skill_id, rank, rank_multiplier) VALUES (?, ?, ?, ?)',
            [characterId, skillId, rank, multiplier]
        );
    },

    getMaxMultiplier: async (characterId) => {
        const [rows] = await db.query(
            'SELECT MAX(rank_multiplier) as max_skill FROM character_skills WHERE character_id = ?',
            [characterId]
        );
        return rows[0].max_skill || 1.0;
    },

    upgradeRandomSkill: async (characterId) => {
        return await db.query(
            `UPDATE character_skills 
             SET rank = IF(rank='E','D', IF(rank='D','C', IF(rank='C','B', IF(rank='B','A', IF(rank='A','S', IF(rank='S','SS', 'SSS')))))),
                 rank_multiplier = rank_multiplier + 0.15 
             WHERE character_id = ? LIMIT 1`, [characterId]
        );
    }
};

module.exports = Skill;