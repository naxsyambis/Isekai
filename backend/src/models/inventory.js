const db = require('../config/database');

const Inventory = {
    addItem: async (characterId, itemId) => {
        return await db.query('INSERT INTO inventory (character_id, item_id, is_equipped) VALUES (?, ?, FALSE)', [characterId, itemId]);
    },
    getEquippedBuff: async (characterId) => {
        // Menghitung bonus tambahan stat item pasif (baju/pet/alat)
        const [rows] = await db.query(
            `SELECT SUM(i.buff_multiplier - 1.0) as item_bonus 
             FROM inventory inv 
             JOIN items i ON inv.item_id = i.id 
             WHERE inv.character_id = ? AND inv.is_equipped = TRUE`, [characterId]
        );
        return parseFloat(rows[0].item_bonus || 0);
    }
};

module.exports = Inventory;