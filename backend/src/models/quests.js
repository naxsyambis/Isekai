const db = require('../config/database');

const Quest = {
    create: async (gmId, title, description, difficulty, gold, exp, penalty, deadline) => {
        return await db.query(
            `INSERT INTO quests (guild_master_id, title, description, difficulty, base_reward_gold, base_reward_exp, penalty_exp, deadline, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'available')`,
            [gmId, title, description, difficulty, gold, exp, penalty, deadline]
        );
    },
    findById: async (id) => {
        const [rows] = await db.query('SELECT * FROM quests WHERE id = ?', [id]);
        return rows[0];
    },
    takeQuest: async (id, characterId) => {
        return await db.query('UPDATE quests SET player_id = ?, status = "taken" WHERE id = ?', [characterId, id]);
    },
    updateStatus: async (id, status) => {
        return await db.query('UPDATE quests SET status = ? WHERE id = ?', [status, id]);
    }
};

module.exports = Quest;