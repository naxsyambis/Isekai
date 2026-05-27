const express = require('express');
const router = express.Router();
const questController = require('../controllers/quest.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { requireGuildMaster, requirePlayer } = require('../middleware/role.middleware');

router.post('/create', authMiddleware, requireGuildMaster, questController.createQuestByGM);
router.post('/take', authMiddleware, requirePlayer, questController.takeQuest);
router.post('/complete', authMiddleware, requirePlayer, questController.completeQuest);

module.exports = router;