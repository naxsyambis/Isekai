const db = require('../config/database');

const Inventory = {
    addItem: async (charId, itemId) => {
        return await db.query('INSERT INTO inventory (character_id, item_id) VALUES (?, ?)', [charId, itemId]);
    },
    getEquippedBuff: async (charId) => {
        const [rows] = await db.query(
            'SELECT SUM(i.buff_multiplier - 1) as bonus FROM inventory inv JOIN items i ON inv.item_id = i.id WHERE inv.character_id = ? AND inv.is_equipped = 1',
            [charId]
        );
        return parseFloat(rows[0].bonus || 0);
    }
};
module.exports = Inventory;