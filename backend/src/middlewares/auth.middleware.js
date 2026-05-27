const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ status: 'error', message: 'Akses ditolak, token tidak ditemukan.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Menyimpan id user dan role dari isi token jwt
        next();
    } catch (error) {
        return res.status(403).json({ status: 'error', message: 'Token tidak valid atau sudah kadaluwarsa.' });
    }
};