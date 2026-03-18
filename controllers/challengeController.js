const ChallengeService = require('../services/challengeService');

class ChallengeController {
    static async getAllChallenges(req, res) {
        try {
            const challenges = await ChallengeService.getAllChallenges();
            res.json(challenges);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async createChallenge(req, res) {
        try {
            const result = await ChallengeService.createChallenge(req.body);
            res.status(201).json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async updateChallenge(req, res) {
        try {
            const { id } = req.params;
            const result = await ChallengeService.updateChallenge(id, req.body);
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async deleteChallenge(req, res) {
        try {
            const { id } = req.params;
            const result = await ChallengeService.deleteChallenge(id);
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = ChallengeController;
