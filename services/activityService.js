const ActivityModel = require("../models/activityModel");

class ActivityService {
  // ==========================================
  // 1. REGISTRASI (USER-CHALLENGES)
  // ==========================================

  static async getAllRegistrations() {
    return await ActivityModel.getAllRegistrations();
  }

  static async getMyRegistrations(userId) {
    return await ActivityModel.getMyRegistrations(userId);
  }

  static async joinChallenge(userId, challengeId, category) {
    await ActivityModel.joinChallenge(userId, challengeId, category);
    return {
      message: "Successfully joined the challenge, waiting for verification.",
    };
  }

  static async verifyRegistration(id) {
    await ActivityModel.verifyRegistration(id);
    return { message: "Registration verified successfully." };
  }

  static async deleteRegistration(id) {
    const result = await ActivityModel.deleteRegistration(id);
    if (!result) throw new Error("Registration not found");
    return { message: "Registration deleted/rejected successfully" };
  }

  // ==========================================
  // 2. AKTIVITAS (ACTIVITIES) - WITH LOCK LOGIC
  // ==========================================

  static async getAllActivities() {
    return await ActivityModel.getAllActivities();
  }

  static async getMyActivities(userId) {
    return await ActivityModel.getMyActivities(userId);
  }

  static async uploadActivity(data, file) {
    if (!file) throw new Error("Screenshot is required");

    // --- LOGIC LOCK 21X UPLOAD ---
    const currentCount = await ActivityModel.countUserActivities(data.userId);
    if (currentCount >= 21) {
      throw new Error(
        "Batas maksimal upload laporan (21 kali) telah tercapai.",
      );
    }
    // -----------------------------

    const screenshotUrl = file.filename;

    const activityData = {
      userId: data.userId,
      challengeId: data.challengeId,
      category: data.category,
      date: data.date,
      distance: data.distance,
      location: data.location,
      time: data.time,
      ig_link: data.igLink,
      screenshot: screenshotUrl,
    };

    await ActivityModel.createActivity(activityData);
    return {
      message: "Activity uploaded, waiting for verification",
      screenshot: screenshotUrl,
    };
  }

  static async verifyActivity(id) {
    const activity = await ActivityModel.verifyActivity(id);
    if (!activity) throw new Error("Activity not found");
    return { message: "Activity verified successfully" };
  }

  static async rejectActivity(id, reason) {
    await ActivityModel.rejectActivity(id, reason);
    return { message: "Activity rejected successfully" };
  }

  /**
   * SERVICE BARU: deleteActivity
   * Menghapus aktivitas dan menyesuaikan total_distance jika sudah verified
   */
  static async deleteActivity(id) {
    // 1. Cari data aktivitas untuk cek status & jarak
    const activities = await ActivityModel.getAllActivities(); // Atau buat method findById di model
    const activity = activities.find((a) => a.id == id);

    if (!activity) throw new Error("Activity not found");

    // 2. Jika status sudah 'verified', kita harus kurangi total_distance di user_challenges
    if (activity.status === "verified") {
      // Kita panggil query update kebalikan (mengurangi distance)
      const updateUcQuery = `
          UPDATE user_challenges 
          SET total_distance = total_distance - ?
          WHERE user_id = ? AND challenge_id = ?
      `;
      const db = require("../config/db"); // Import db jika perlu eksekusi langsung di sini
      await db.query(updateUcQuery, [
        activity.distance,
        activity.user_id,
        activity.challenge_id,
      ]);
    }

    // 3. Hapus data dari tabel activities
    const result = await ActivityModel.deleteActivity(id);
    if (!result) throw new Error("Failed to delete activity");

    return {
      message: "Activity deleted successfully and leaderboard updated.",
    };
  }

  // ==========================================
  // 3. LAINNYA
  // ==========================================

  static async getLeaderboard(category) {
    return await ActivityModel.getLeaderboard(category);
  }
}

module.exports = ActivityService;
