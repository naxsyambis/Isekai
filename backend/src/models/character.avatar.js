const db = require('../config/database');

const CharacterAvatar = {
    setAvatar: async (characterId, layerIds) => {
        // Hapus avatar lama terlebih dahulu
        await db.query('DELETE FROM character_avatar WHERE character_id = ?', [characterId]);
        
        // Batch insert layer figma baru yang dipilih
        const values = layerIds.map(layerId => [characterId, layerId]);
        return await db.query('INSERT INTO character_avatar (character_id, avatar_layer_id) VALUES ?', [values]);
    },
    getEquipped: async (characterId) => {
        const [rows] = await db.query(
            `SELECT al.* FROM character_avatar ca 
             JOIN avatar_layers al ON ca.avatar_layer_id = al.id 
             WHERE ca.character_id = ?`, [characterId]
        );
        return rows;
    }
};

module.exports = CharacterAvatar;