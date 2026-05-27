const db = require('../config/database');

exports.createCharacter = async (req, res) => {
    const { character_name, race_id, selected_layers } = req.body; // selected_layers berupa array id layer dari figma [1, 5, 8, 12]
    const user_id = req.user.id;

    try {
        // Cek jika user sudah punya karakter
        const [existingChar] = await db.query('SELECT id FROM characters WHERE user_id = ?', [user_id]);
        if (existingChar.length > 0) {
            return res.status(400).json({ status: 'error', message: 'Kamu sudah memiliki karakter di dunia ini!' });
        }

        // 1. Buat Karakter Utama
        const [charResult] = await db.query(
            'INSERT INTO characters (user_id, character_name, race_id, gold) VALUES (?, ?, ?, 0)',
            [user_id, character_name, race_id]
        );
        const characterId = charResult.insertId;

        // 2. Pasang Komponen Penampilan Karakter (Layering Figma)
        if (selected_layers && selected_layers.length > 0) {
            const avatarValues = selected_layers.map(layerId => [characterId, layerId]);
            await db.query('INSERT INTO character_avatar (character_id, avatar_layer_id) VALUES ?', [avatarValues]);
        }

        // 3. Pengecekan Kekuatan Awal (Gacha Skill Acak untuk Awal Game)
        const [allSkills] = await db.query('SELECT id FROM skills');
        if (allSkills.length > 0) {
            const randomSkill = allSkills[Math.floor(Math.random() * allSkills.length)];
            const ranks = ['E', 'D', 'C', 'B', 'A', 'S'];
            const randomRank = ranks[Math.floor(Math.random() * ranks.length)];
            
            // Tentukan multiplier berdasarkan rank acak
            const multipliers = { 'E': 1.0, 'D': 1.1, 'C': 1.2, 'B': 1.3, 'A': 1.5, 'S': 1.8 };
            const rankMultiplier = multipliers[randomRank];

            await db.query(
                'INSERT INTO character_skills (character_id, skill_id, rank, rank_multiplier) VALUES (?, ?, ?, ?)',
                [characterId, randomSkill.id, randomRank, rankMultiplier]
            );
        }

        res.status(201).json({ status: 'success', message: 'Karakter berhasil dibuat! Silakan kunjungi papan pengumuman guild.' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

exports.buyItem = async (req, res) => {
    const { character_id, item_id } = req.body;
    try {
        const [chars] = await db.query('SELECT gold, current_level_character FROM characters WHERE id = ?', [character_id]);
        const [items] = await db.query('SELECT * FROM items WHERE id = ?', [item_id]);

        if (chars.length === 0 || items.length === 0) {
            return res.status(404).json({ status: 'error', message: 'Karakter atau Item Toko tidak ditemukan.' });
        }

        const character = chars[0];
        const item = items[0];

        if (character.gold < item.price_gold) {
            return res.status(400).json({ status: 'error', message: 'Koin Gold tidak mencukupi untuk membeli ini!' });
        }

        // Kurangi Koin emas
        await db.query('UPDATE characters SET gold = gold - ? WHERE id = ?', [item.price_gold, character_id]);

        if (item.item_type === 'buku_skill') {
            // Menaikkan Level Atribut Karakter Utama dari membaca buku murni
            await db.query('UPDATE characters SET current_level_character = current_level_character + 1 WHERE id = ?', [character_id]);
            
            // Meng-upgrade salah satu skill rank secara acak/bertahap sebagai efek baca buku
            await db.query(
                `UPDATE character_skills 
                 SET rank = IF(rank='E','D', IF(rank='D','C', IF(rank='C','B', IF(rank='B','A', IF(rank='A','S', IF(rank='S','SS', 'SSS')))))),
                     rank_multiplier = rank_multiplier + 0.15 
                 WHERE character_id = ? LIMIT 1`, [character_id]
            );
        } else {
            // Masuk ke inventory sebagai item pendukung / kosmetik baju / pet
            await db.query('INSERT INTO inventory (character_id, item_id, is_equipped) VALUES (?, ?, FALSE)', [character_id, item.id]);
        }

        res.status(200).json({ status: 'success', message: `Berhasil membeli dan mempelajari ${item.item_name}!` });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};