const ActivityModel = require("../models/activityModel");

class ActivityService {
  // TAMBAHKAN INI: Untuk Admin mengambil semua data pendaftaran
  static async getAllRegistrations() {
    // Logika query gabungan biasanya ada di Model, pastikan ActivityModel punya getAllRegistrations
    const registrations = await ActivityModel.getAllRegistrations();
    return registrations;
  }

  // TAMBAHKAN INI: Untuk Admin menghapus/menolak pendaftaran
  static async deleteRegistration(id) {
    const result = await ActivityModel.deleteRegistration(id);
    if (!result) throw new Error("Registration not found");
    return { message: "Registration deleted/rejected successfully" };
  }

  // --- Kode lama Anda di bawah ini ---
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

  static async uploadActivity(data, file) {
    if (!file) throw new Error("Screenshot is required");
    const screenshotUrl = file.filename; // Sesuaikan dengan cara Anda menyimpan di DB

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

  static async verifyActivity(id, points = 0) {
    const activity = await ActivityModel.verifyActivity(id, points);
    if (!activity) throw new Error("Activity not found");
    return { message: "Activity verified successfully", pointsAdded: points };
  }

  static async rejectActivity(id, reason) {
    await ActivityModel.rejectActivity(id, reason);
    return { message: "Activity rejected successfully" };
  }

  static async getLeaderboard(challengeId, category) {
    const leaderboard = await ActivityModel.getLeaderboard(
      challengeId,
      category,
    );
    return leaderboard;
  }
}

module.exports = ActivityService;
