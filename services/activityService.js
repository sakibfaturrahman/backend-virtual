const ActivityModel = require("../models/activityModel");

class ActivityService {
  // ==========================================
  // 1. REGISTRASI (USER-CHALLENGES)
  // ==========================================

  // [ADMIN] Ambil semua data pendaftaran peserta
  static async getAllRegistrations() {
    return await ActivityModel.getAllRegistrations();
  }

  // [USER] Ambil pendaftaran milik user itu sendiri (FIX 500)
  static async getMyRegistrations(userId) {
    return await ActivityModel.getMyRegistrations(userId);
  }

  // [USER] Bergabung ke tantangan baru
  static async joinChallenge(userId, challengeId, category) {
    await ActivityModel.joinChallenge(userId, challengeId, category);
    return {
      message: "Successfully joined the challenge, waiting for verification.",
    };
  }

  // [ADMIN] Verifikasi pendaftaran peserta
  static async verifyRegistration(id) {
    await ActivityModel.verifyRegistration(id);
    return { message: "Registration verified successfully." };
  }

  // [ADMIN] Menghapus/Menolak pendaftaran
  static async deleteRegistration(id) {
    const result = await ActivityModel.deleteRegistration(id);
    if (!result) throw new Error("Registration not found");
    return { message: "Registration deleted/rejected successfully" };
  }

  // ==========================================
  // 2. AKTIVITAS (ACTIVITIES)
  // ==========================================

  // [ADMIN] Ambil semua aktivitas untuk dashboard admin (FIX 500)
  static async getAllActivities() {
    return await ActivityModel.getAllActivities();
  }

  // [USER] Ambil riwayat aktivitas milik sendiri (FIX 500)
  static async getMyActivities(userId) {
    return await ActivityModel.getMyActivities(userId);
  }

  // [USER] Upload bukti lari/jalan
  static async uploadActivity(data, file) {
    if (!file) throw new Error("Screenshot is required");
    const screenshotUrl = file.filename;

    const activityData = {
      userId: data.userId,
      challengeId: data.challengeId,
      category: data.category,
      date: data.date,
      distance: data.distance,
      location: data.location,
      time: data.time,
      igLink: data.igLink,
      screenshot: screenshotUrl,
    };

    await ActivityModel.createActivity(activityData);
    return {
      message: "Activity uploaded, waiting for verification",
      screenshot: screenshotUrl,
    };
  }

  // [ADMIN] Verifikasi bukti aktivitas (Tambah poin/jarak)
  static async verifyActivity(id, points = 0) {
    const activity = await ActivityModel.verifyActivity(id, points);
    if (!activity) throw new Error("Activity not found");
    return { message: "Activity verified successfully", pointsAdded: points };
  }

  // [ADMIN] Tolak bukti aktivitas
  static async rejectActivity(id, reason) {
    await ActivityModel.rejectActivity(id, reason);
    return { message: "Activity rejected successfully" };
  }

  // ==========================================
  // 3. LAINNYA
  // ==========================================

  // [PUBLIC] Ambil data papan peringkat
  static async getLeaderboard(challengeId, category) {
    const leaderboard = await ActivityModel.getLeaderboard(
      challengeId,
      category,
    );
    return leaderboard;
  }
}

module.exports = ActivityService;
