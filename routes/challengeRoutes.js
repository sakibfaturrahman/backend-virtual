const express = require('express');
const router = express.Router();
const ChallengeController = require('../controllers/challengeController');
const { verifyToken, verifyAdmin } = require('../middleware/auth');

router.get('/', verifyToken, ChallengeController.getAllChallenges);
router.post('/', verifyAdmin, ChallengeController.createChallenge);
router.put('/:id', verifyAdmin, ChallengeController.updateChallenge);
router.delete('/:id', verifyAdmin, ChallengeController.deleteChallenge);

module.exports = router;
