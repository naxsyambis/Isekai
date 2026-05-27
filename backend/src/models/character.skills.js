const db = require('../config/database');

const CharacterSkill = {
    addSkill: async (charId, skillId, rank, mult) => {
        return await db.query(
            'INSERT INTO character_skills (character_id, skill_id, rank, rank_multiplier) VALUES (?, ?, ?, ?)',
            [charId, skillId, rank, mult]
        );
    },
    getBestMultiplier: async (charId) => {
        const [rows] = await db.query('SELECT MAX(rank_multiplier) as max_m FROM character_skills WHERE character_id = ?', [charId]);
        return rows[0].max_m || 1.0;
    }
};
module.exports = CharacterSkill;