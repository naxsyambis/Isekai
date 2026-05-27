const Quest = require('../models/quests');
const Character = require('../models/characters');
const CharacterSkill = require('../models/character.skills');
const Inventory = require('../models/inventory');
const ActiveBuff = require('../models/active.buffs');

const rankWeights = { 'E': 1, 'D': 2, 'C': 3, 'B': 4, 'A': 5, 'S': 6, 'SS': 7, 'SSS': 8 };

exports.takeQuest = async (req, res) => {
    const { quest_id, character_id } = req.body;
    try {
        const quest = await Quest.findById(quest_id);
        if (!quest || quest.status !== 'available') {
            return res.status(400).json({ status: 'error', message: 'Tugas papan guild tidak tersedia.' });
        }
        await Quest.takeQuest(quest_id, character_id);
        res.status(200).json({ status: 'success', message: 'Misi diambil! Segera selesaikan todo list-mu.' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

exports.completeQuest = async (req, res) => {
    const { quest_id, character_id } = req.body;
    try {
        const quest = await Quest.findById(quest_id);
        if (!quest || quest.status !== 'taken') {
            return res.status(400).json({ status: 'error', message: 'Misi tidak valid atau sudah diselesaikan.' });
        }

        // Pengecekan Batas Waktu DL (Deadline) Secara Real-Time
        const waktuSekarang = new Date();
        if (waktuSekarang > new Date(quest.deadline)) {
            await Quest.updateStatus(quest_id, 'failed');
            // Menghapus EXP reputasi guild karena kelalaian pengerjaan tugas petualang
            const db = require('../config/database');
            await db.query('UPDATE characters SET current_exp_guild = GREATEST(0, current_exp_guild - ?) WHERE id = ?', [quest.penalty_exp, character_id]);
            
            return res.status(400).json({ 
                status: 'failed', 
                message: `Misi Gagal! Batas waktu DL habis. Kamu terkena denda penalti sebesar ${quest.penalty_exp} EXP.` 
            });
        }

        // 1. Ambil Data Atribut Multiplier Kekuatan Karakter
        const bestSkill = await CharacterSkill.getBestSkill(character_id);
        const itemBonus = await Inventory.getEquippedBuff(character_id);
        const gachaBonus = await ActiveBuff.getActiveBonus(character_id);

        // LOGIKA PILIHAN FORMULA JALUR UTAMA (Sesuai kesepakatan Opsi A / Opsi B)
        // Kita gunakan Opsi A: Multiplier Langsung Terhadap Poin Hadiah Dasar Tugas
        const totalMultiplier = bestSkill.rank_multiplier + itemBonus + gachaBonus;

        const finalGold = Math.round(quest.base_reward_gold * totalMultiplier);
        const finalExp = Math.round(quest.base_reward_exp * totalMultiplier);

        // 2. Simpan Hadiah Koin dan EXP ke Guild Card
        await Quest.updateStatus(quest_id, 'completed');
        await Character.updateRewards(character_id, finalGold, finalExp);

        // 3. Alur Hubungan Kemajuan: Kenaikan Level Guild Reputasi Adventure
        const updatedChar = await Character.findById(character_id);
        let { current_exp_guild, guild_level } = updatedChar;
        let triggeredSpinGacha = false;

        if (current_exp_guild >= 100) { // Batas naik per 100 EXP Reputasi
            guild_level += 1;
            current_exp_guild -= 100;
            await Character.updateLevelGuild(character_id, guild_level, current_exp_guild);
            triggeredSpinGacha = true; // Trigger untuk gacha spin master dewa di halaman frontend
        }

        res.status(200).json({
            status: 'success',
            message: 'Tugas Isekai berhasil dilaporkan!',
            triggeredSpinGacha,
            gained: { gold: finalGold, exp: finalExp, current_multiplier: totalMultiplier.toFixed(2) }
        });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

exports.createQuestByGM = async (req, res) => {
    const { title, description, difficulty, base_reward_gold, base_reward_exp, penalty_exp, deadline } = req.body;
    const guild_master_id = req.user.id;
    try {
        await Quest.create(guild_master_id, title, description, difficulty, base_reward_gold, base_reward_exp, penalty_exp, deadline);
        res.status(201).json({ status: 'success', message: 'Tugas papan informasi baru berhasil dipaku oleh Guild Master!' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};