const ActivityService = require("../services/activityService");

class ActivityController {
  static async getAllRegistrations(req, res) {
    try {
      // Memanggil service untuk mengambil data dari model
      const result = await ActivityService.getAllRegistrations();
      res.json(result);
    } catch (error) {
      console.error("[Controller Error] getAllRegistrations:", error.message);
      res.status(500).json({ error: error.message });
    }
  }

  static async deleteRegistration(req, res) {
    try {
      const { id } = req.params;
      const result = await ActivityService.deleteRegistration(id);
      res.json(result);
    } catch (error) {
      console.error("[Controller Error] deleteRegistration:", error.message);
      res.status(500).json({ error: error.message });
    }
  }

  static async joinChallenge(req, res) {
    try {
      const { challengeId, category } = req.body;
      // Pastikan middleware auth sudah mengisi req.user
      const userId = req.user.id;
      const result = await ActivityService.joinChallenge(
        userId,
        challengeId,
        category,
      );
      res.status(201).json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async verifyRegistration(req, res) {
    try {
      const { id } = req.params;
      const result = await ActivityService.verifyRegistration(id);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async uploadActivity(req, res) {
    try {
      const data = {
        ...req.body,
        userId: req.user.id, // Attach user id from JWT
      };
      const result = await ActivityService.uploadActivity(data, req.file);
      res.status(201).json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async verifyActivity(req, res) {
    try {
      const { id } = req.params;
      const { points } = req.body;
      const result = await ActivityService.verifyActivity(id, points);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async rejectActivity(req, res) {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const result = await ActivityService.rejectActivity(id, reason);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getLeaderboard(req, res) {
    try {
      const { challengeId, category } = req.params;
      const result = await ActivityService.getLeaderboard(
        challengeId,
        category,
      );
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = ActivityController;
