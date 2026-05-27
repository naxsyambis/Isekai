const db = require('../config/database');

const CharacterSkill = {
    addInitialSkill: async (characterId, skillId, rank, multiplier) => {
        return await db.query(
            'INSERT INTO character_skills (character_id, skill_id, rank, rank_multiplier) VALUES (?, ?, ?, ?)',
            [characterId, skillId, rank, multiplier]
        );
    },
    getBestSkill: async (characterId) => {
        const [rows] = await db.query(
            'SELECT rank, rank_multiplier FROM character_skills WHERE character_id = ? ORDER BY rank_multiplier DESC LIMIT 1',
            [characterId]
        );
        return rows[0] || { rank: 'E', rank_multiplier: 1.0 };
    },
    upgradeSkillsFromBook: async (characterId) => {
        // Logika upgrade rank otomatis naik satu tingkat saat membaca buku skill
        return await db.query(
            `UPDATE character_skills 
             SET rank = IF(rank='E','D', IF(rank='D','C', IF(rank='C','B', IF(rank='B','A', IF(rank='A','S', IF(rank='S','SS', 'SSS')))))),
                 rank_multiplier = CASE 
                    WHEN rank='E' THEN 1.1 WHEN rank='D' THEN 1.2 WHEN rank='C' THEN 1.3 
                    WHEN rank='B' THEN 1.5 WHEN rank='A' THEN 1.8 WHEN rank='S' THEN 2.0 
                    ELSE 2.5 END
             WHERE character_id = ? LIMIT 1`, [characterId]
        );
    }
};

module.exports = CharacterSkill;