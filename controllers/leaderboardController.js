const ActivityModel = require("../models/activityModel");

class LeaderboardController {
  // Digunakan untuk halaman Leaderboard Umum
  static async getLeaderboard(req, res) {
    const { category } = req.query;
    try {
      if (!category) {
        return res.status(400).json({ error: "Category is required" });
      }
      const data = await ActivityModel.getLeaderboard(null, category);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Digunakan khusus untuk halaman Hall of Finishers (Podium)
  static async getWinners(req, res) {
    const { category } = req.query;
    try {
      if (!category) {
        return res.status(400).json({ error: "Category is required" });
      }
      const winners = await ActivityModel.getWinnersByCategory(category);
      res.json(winners);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = LeaderboardController;
