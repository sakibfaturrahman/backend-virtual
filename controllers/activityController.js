const ActivityService = require("../services/activityService");

class ActivityController {
  // ==========================================
  // 1. REGISTRASI (USER-CHALLENGES)
  // ==========================================

  // [ADMIN] Ambil semua pendaftaran
  static async getAllRegistrations(req, res) {
    try {
      const result = await ActivityService.getAllRegistrations();
      res.json(result);
    } catch (error) {
      console.error("[Controller Error] getAllRegistrations:", error.message);
      res.status(500).json({ error: error.message });
    }
  }

  // [USER] Ambil pendaftaran milik sendiri
  static async getMyRegistrations(req, res) {
    try {
      const userId = req.user.id; // Diambil dari JWT Token via middleware
      const result = await ActivityService.getMyRegistrations(userId);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // [USER] Daftar challenge baru
  static async joinChallenge(req, res) {
    try {
      const { challengeId, category } = req.body;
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

  // [ADMIN] Verifikasi pendaftaran
  static async verifyRegistration(req, res) {
    try {
      const { id } = req.params;
      const result = await ActivityService.verifyRegistration(id);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // [ADMIN] Hapus/Tolak pendaftaran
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

  // ==========================================
  // 2. AKTIVITAS (ACTIVITIES)
  // ==========================================

  // [ADMIN] Ambil semua aktivitas
  static async getAllActivities(req, res) {
    try {
      const result = await ActivityService.getAllActivities();
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // [USER] Ambil aktivitas milik sendiri
  static async getMyActivities(req, res) {
    try {
      const userId = req.user.id;
      const result = await ActivityService.getMyActivities(userId);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // [USER] Upload bukti baru (Logic Lock 21x ada di Service)
  static async uploadActivity(req, res) {
    try {
      const data = {
        ...req.body,
        userId: req.user.id,
      };
      const result = await ActivityService.uploadActivity(data, req.file);
      res.status(201).json(result);
    } catch (error) {
      // Error batas 21x akan ditangkap di sini
      res.status(400).json({ error: error.message });
    }
  }

  // [ADMIN] Verifikasi bukti (Tanpa Points)
  static async verifyActivity(req, res) {
    try {
      const { id } = req.params;
      const result = await ActivityService.verifyActivity(id);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // [ADMIN] Tolak bukti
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

  // [ADMIN/USER] Hapus aktivitas (Update Baru)
  static async deleteActivity(req, res) {
    try {
      const { id } = req.params;
      const result = await ActivityService.deleteActivity(id);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // ==========================================
  // 3. LAINNYA
  // ==========================================

  // Leaderboard disesuaikan dengan Model terbaru (hanya butuh category)
  static async getLeaderboard(req, res) {
    try {
      const { category } = req.query; // Biasanya dikirim via query ?category=run_40k
      const result = await ActivityService.getLeaderboard(category);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = ActivityController;
