const db = require('../config/database');

const AvatarLayer = {
    getByRace: async (raceId) => {
        const [rows] = await db.query('SELECT * FROM avatar_layers WHERE race_id = ? OR race_id IS NULL', [raceId]);
        return rows;
    }
};
module.exports = AvatarLayer;