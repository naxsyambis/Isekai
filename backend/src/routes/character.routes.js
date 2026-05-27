const express = require('express');
const router = express.Router();
const charController = require('../controllers/character.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { requirePlayer } = require('../middleware/role.middleware');

router.post('/create', authMiddleware, requirePlayer, charController.createCharacter);
router.post('/buy-item', authMiddleware, requirePlayer, charController.buyItem);

module.exports = router;