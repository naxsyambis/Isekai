const db = require('../config/database');

const CharacterAvatar = {
    setAvatar: async (characterId, layerIds) => {
        await db.query('DELETE FROM character_avatar WHERE character_id = ?', [characterId]);
        const values = layerIds.map(id => [characterId, id]);
        return await db.query('INSERT INTO character_avatar (character_id, avatar_layer_id) VALUES ?', [values]);
    }
};
module.exports = CharacterAvatar;