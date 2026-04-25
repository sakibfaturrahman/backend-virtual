const ActivityModel = require("../models/activityModel");

class ActivityService {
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

  static async getAllActivities() {
    return await ActivityModel.getAllActivities();
  }

  static async getMyActivities(userId) {
    return await ActivityModel.getMyActivities(userId);
  }

  static async uploadActivity(data, file) {
    if (!file) throw new Error("Screenshot is required");
    const screenshotUrl = file.filename;

    const activityData = {
      userId: data.userId,
      challengeId: data.challengeId,
      category: data.category,
      date: data.date,
      distance: data.distance,
      checkpoint_number: data.checkpoint_number, // Menyesuaikan field di screenshot DB
      ig_link: data.igLink, // Map dari untaian igLink (camelCase) ke ig_link (snake_case DB)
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
