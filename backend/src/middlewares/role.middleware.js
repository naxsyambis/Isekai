exports.requireGuildMaster = (req, res, next) => {
    if (req.user.role !== 'guild_master') {
        return res.status(403).json({ status: 'error', message: 'Akses ditolak. Hanya untuk Guild Master.' });
    }
    next();
};

exports.requirePlayer = (req, res, next) => {
    if (req.user.role !== 'player') {
        return res.status(403).json({ status: 'error', message: 'Akses ditolak. Hanya untuk Player.' });
    }
    next();
};