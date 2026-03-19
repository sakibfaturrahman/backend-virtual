const ChallengeService = require("../services/challengeService");

class ChallengeController {
  // [USER/ADMIN] Ambil semua tantangan
  static async getAllChallenges(req, res) {
    try {
      const challenges = await ChallengeService.getAllChallenges();
      res.json(challenges);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // [USER/ADMIN] Ambil detail satu tantangan berdasarkan ID (FIX 503)
  static async getChallengeById(req, res) {
    try {
      const { id } = req.params;
      const challenge = await ChallengeService.getChallengeById(id);
      if (!challenge) {
        return res.status(404).json({ error: "Challenge tidak ditemukan" });
      }
      res.json(challenge);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // [ADMIN] Membuat tantangan baru
  static async createChallenge(req, res) {
    try {
      const result = await ChallengeService.createChallenge(req.body);
      res.status(201).json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // [ADMIN] Update data tantangan
  static async updateChallenge(req, res) {
    try {
      const { id } = req.params;
      const result = await ChallengeService.updateChallenge(id, req.body);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // [ADMIN] Menghapus tantangan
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
