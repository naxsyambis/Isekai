const db = require('../config/database');

const Quest = {
    findById: async (id) => {
        const [rows] = await db.query('SELECT * FROM quests WHERE id = ?', [id]);
        return rows[0];
    },

    create: async (gmId, title, description, difficulty, gold, exp, penalty, deadline) => {
        return await db.query(
            `INSERT INTO quests (guild_master_id, title, description, difficulty, base_reward_gold, base_reward_exp, penalty_exp, deadline, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'available')`,
            [gmId, title, description, difficulty, gold, exp, penalty, deadline]
        );
    },

    take: async (id, characterId) => {
        return await db.query(
            'UPDATE quests SET player_id = ?, status = "taken" WHERE id = ?',
            [characterId, id]
        );
    },

    updateStatus: async (id, status) => {
        return await db.query('UPDATE quests SET status = ? WHERE id = ?', [status, id]);
    },

    // Fungsi otomatis untuk memeriksa misi yang terlambat dari deadline secara massal
    checkOverdueQuests: async () => {
        // Ambil semua misi pengerjaan yang sudah melewati batas waktu sekarang
        const [overdue] = await db.query(
            'SELECT id, player_id, penalty_exp FROM quests WHERE status = "taken" AND deadline < NOW()'
        );

        for (const quest of overdue) {
            // Ubah status jadi failed
            await db.query('UPDATE quests SET status = "failed" WHERE id = ?', [quest.id]);
            // Potong EXP karakter agar jera
            await db.query(
                'UPDATE characters SET current_exp_guild = GREATEST(0, current_exp_guild - ?) WHERE id = ?',
                [quest.penalty_exp, quest.player_id]
            );
        }
        return overdue.length;
    }
};

module.exports = Quest;