const Character = require('../models/characters');
const CharacterAvatar = require('../models/character.avatar');
const CharacterSkill = require('../models/character.skills');
const Skill = require('../models/skills');
const Item = require('../models/items');
const Inventory = require('../models/inventory');

exports.createCharacter = async (req, res) => {
    const { character_name, race_id, selected_layers } = req.body; // selected_layers: array id figma [1, 3, 5]
    const user_id = req.user.id;

    try {
        const existingChar = await Character.findByUserId(user_id);
        if (existingChar) {
            return res.status(400).json({ status: 'error', message: 'Kamu sudah memiliki satu Guild Card karakter!' });
        }

        // 1. Buat Karakter Utama
        const characterId = await Character.create(user_id, character_name, race_id);

        // 2. Pasang Layer Kostum Figma awal
        if (selected_layers && selected_layers.length > 0) {
            await CharacterAvatar.setAvatar(characterId, selected_layers);
        }

        // 3. Pengecekan Kekuatan Otomatis (Gacha Kekuatan Awal)
        const skills = await Skill.getAll();
        if (skills.length > 0) {
            const randomSkill = skills[Math.floor(Math.random() * skills.length)];
            const ranks = ['E', 'D', 'C', 'B', 'A', 'S'];
            const multipliers = { 'E': 1.0, 'D': 1.1, 'C': 1.2, 'B': 1.3, 'A': 1.5, 'S': 1.8 };
            
            const randomRank = ranks[Math.floor(Math.random() * ranks.length)];
            const initialMultiplier = multipliers[randomRank];

            await CharacterSkill.addInitialSkill(characterId, randomSkill.id, randomRank, initialMultiplier);
        }

        res.status(201).json({ status: 'success', message: 'Karakter berhasil bangkit! Silakan cek Guild Card profil.' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

exports.buyItem = async (req, res) => {
    const { character_id, item_id } = req.body;
    try {
        const character = await Character.findById(character_id);
        const item = await Item.findById(item_id);

        if (!character || !item) {
            return res.status(404).json({ status: 'error', message: 'Karakter atau Item Toko tidak ditemukan.' });
        }

        if (character.gold < item.price_gold) {
            return res.status(400).json({ status: 'error', message: 'Koin Emas tidak mencukupi untuk melakukan transaksi.' });
        }

        // Kurangi Emas Koin
        await Character.reduceGold ? await Character.reduceGold(character_id, item.price_gold) : null; 
        // fallback langsung ke query jika helper belum selesai:
        const db = require('../config/database');
        await db.query('UPDATE characters SET gold = gold - ? WHERE id = ?', [item.price_gold, character_id]);

        if (item.item_type === 'buku_skill') {
            // Jalur Murni: Buku Skill menaikkan level dasar Karakter & menaikkan rank skill di Guild Card
            await Character.updateLevelCharacter(character_id);
            await CharacterSkill.upgradeSkillsFromBook(character_id);
        } else {
            // Masuk ke tas inventory (Baju/Pet/Alat) untuk mempermudah tugas mendatang
            await Inventory.addItem(character_id, item.id);
        }

        res.status(200).json({ status: 'success', message: `Berhasil membeli dan menggunakan ${item.item_name}!` });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};