const GachaReward = require('../models/gacha.rewards');
const ActiveBuff = require('../models/active.buffs');
const Character = require('../models/characters');

exports.spinWheelBonus = async (req, res) => {
    const { character_id } = req.body;
    try {
        const reward = await GachaReward.getRandomReward();
        if (!reward) {
            return res.status(404).json({ status: 'error', message: 'Hadiah keberuntungan dewa belum disiapkan oleh Guild Master.' });
        }

        // Jika tipenya berkat dewa / buff durasi pengali multiplier poin task
        if (reward.duration_minutes > 0) {
            await ActiveBuff.addBuff(character_id, reward.id, reward.duration_minutes);
        } else {
            // Jika hadiah berupa koin gold instan langsung ke dompet
            const db = require('../config/database');
            await db.query('UPDATE characters SET gold = gold + 500 WHERE id = ?', [character_id]);
        }

        res.status(200).json({
            status: 'success',
            message: `Roda berputar! Kamu diberkati hadiah: ${reward.reward_name}`,
            reward
        });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};