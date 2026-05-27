const Quest = require('../models/quests');
const Character = require('../models/characters');
const Skill = require('../models/skills');
const Item = require('../models/items');
const Gacha = require('../models/gacha');

// ==========================================
// ROUTE: PLAYER TAKE QUEST
// ==========================================
exports.takeQuest = async (req, res) => {
    const { quest_id, character_id } = req.body;
    try {
        // Ambil data quest menggunakan layer Model
        const quest = await Quest.findById(quest_id);
        if (!quest || quest.status !== 'available') {
            return res.status(400).json({ 
                status: 'error', 
                message: 'Tugas tidak tersedia atau sudah diambil orang lain!' 
            });
        }

        // Jalankan fungsi take quest pada model
        await Quest.take(quest_id, character_id);

        res.status(200).json({ 
            status: 'success', 
            message: 'Misi telah diambil! Selesaikan sebelum batas waktu berakhir.' 
        });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

// ==========================================
// ROUTE: PLAYER COMPLETE QUEST (TODO LIST CHECK)
// ==========================================
exports.completeQuest = async (req, res) => {
    const { quest_id, character_id } = req.body;
    try {
        // 1. Ambil data Quest via model & cek statusnya
        const quest = await Quest.findById(quest_id);
        if (!quest || quest.status !== 'taken') {
            return res.status(400).json({ 
                status: 'error', 
                message: 'Misi tidak valid atau belum diambil.' 
            });
        }

        // Cek keterlambatan waktu real-time
        const waktuSekarang = new Date();
        if (waktuSekarang > new Date(quest.deadline)) {
            // GAGAL KARENA TERLAMBAT: Update status quest & potong EXP via model
            await Quest.updateStatus(quest_id, 'failed');
            await Character.updateRewards(character_id, 0, -quest.penalty_exp); 
            
            return res.status(400).json({ 
                status: 'failed', 
                message: `Kamu terlambat! Tugas hangus dan kamu terkena penalti pengurangan ${quest.penalty_exp} EXP.` 
            });
        }

        // 2. HITUNG MULTIPLIER BERLAPIS VIA MODEL:
        // A. Pengali Skill Terkuat Player (Permanen)
        const skillMultiplier = await Skill.getMaxMultiplier(character_id);

        // B. Pengali Item Toko yang dipakai (Baju/Pet/Alat)
        const itemBonusMultiplier = await Item.getEquippedBuff(character_id);

        // C. Pengali Berkat Dewa dari durasi Gacha Spin
        const gachaBonusMultiplier = await Gacha.getActiveGachaBuff(character_id);

        // TOTAL KALKULASI MULTIPLIER AKHIR
        const totalMultiplier = skillMultiplier + itemBonusMultiplier + gachaBonusMultiplier;

        const finalGold = Math.round(quest.base_reward_gold * totalMultiplier);
        const finalExp = Math.round(quest.base_reward_exp * totalMultiplier);

        // 3. Eksekusi klaim hadiah ke database profil via model
        await Quest.updateStatus(quest_id, 'completed');
        await Character.updateRewards(character_id, finalGold, finalExp);

        // 4. PENGECEKAN LEVEL UP REPUTASI GUILD ADVENTURE (Per 100 EXP)
        const character = await Character.findById(character_id);
        let { current_exp_guild, guild_level } = character;
        let leveledUp = false;

        if (current_exp_guild >= 100) {
            guild_level += 1;
            current_exp_guild -= 100; // Sisa EXP disimpan
            await Character.updateLevelGuild(character_id, guild_level, current_exp_guild);
            leveledUp = true; // Flag pemicu Spin Wheel Gacha di frontend!
        }

        res.status(200).json({
            status: 'success',
            message: 'Tugas Todo List sukses diselesaikan!',
            leveledUp,
            rewards: { 
                gold: finalGold, 
                exp: finalExp, 
                multiplier_used: totalMultiplier.toFixed(2) 
            }
        });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

// ==========================================
// ROUTE: GUILD MASTER CREATE QUEST
// ==========================================
exports.createQuestByGM = async (req, res) => {
    const { 
        title, 
        description, 
        difficulty, 
        base_reward_gold, 
        base_reward_exp, 
        penalty_exp, 
        deadline 
    } = req.body;
    const guild_master_id = req.user.id; // Didapatkan dari payload decoded JWT
    
    try {
        // Buat quest baru menggunakan fungsi Model Quest
        await Quest.create(
            guild_master_id, 
            title, 
            description, 
            difficulty, 
            base_reward_gold, 
            base_reward_exp, 
            penalty_exp, 
            deadline
        );

        res.status(201).json({ 
            status: 'success', 
            message: 'Tugas baru berhasil dirilis ke Papan Petualang!' 
        });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};