const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./src/routes/auth.routes');
const characterRoutes = require('./src/routes/character.routes');
const questRoutes = require('./src/routes/quest.routes');

const app = express();

app.use(cors());
app.use(express.json());

// Registrasi Base URL Endpoint API
app.use('/api/auth', authRoutes);
app.use('/api/character', characterRoutes);
app.use('/api/quests', questRoutes);

// Penanganan Route Error Global jika tidak ditemukan
app.use((req, res) => {
    res.status(404).json({ status: 'error', message: 'Endpoint tidak ditemukan di dunia ini.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`  Pintu Gerbang Dunia Isekai Terbuka Pada Port: ${PORT}`);
    console.log(`====================================================`);
});