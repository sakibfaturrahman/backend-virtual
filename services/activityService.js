const ActivityModel = require('../models/activityModel');

class ActivityService {
    static async joinChallenge(userId, challengeId, category) {
        await ActivityModel.joinChallenge(userId, challengeId, category);
        return { message: 'Successfully joined the challenge, waiting for verification.' };
    }

    static async verifyRegistration(id) {
        await ActivityModel.verifyRegistration(id);
        return { message: 'Registration verified successfully.' };
    }

    static async uploadActivity(data, file) {
        if (!file) throw new Error('Screenshot is required');

        // Note: For local storage handled by Multer diskStorage, the file URL will be served via /uploads static 
        // In Guide, it mentions S3. Since request specifically asked for Local Storage Multer:
        const screenshotUrl = `/uploads/${file.filename}`;

        const activityData = {
            userId: data.userId, // OR req.user.id if passed from controller
            challengeId: data.challengeId,
            category: data.category,
            date: data.date,
            distance: data.distance,
            location: data.location,
            time: data.time,
            igLink: data.igLink,
            screenshot: screenshotUrl
        };

        await ActivityModel.createActivity(activityData);
        return { message: 'Activity uploaded, waiting for verification', screenshot: screenshotUrl };
    }

    static async verifyActivity(id, points = 0) {
        const activity = await ActivityModel.verifyActivity(id, points);
        if(!activity) throw new Error('Activity not found');
        return { message: 'Activity verified successfully', pointsAdded: points };
    }

    static async rejectActivity(id, reason) {
        await ActivityModel.rejectActivity(id, reason);
        return { message: 'Activity rejected successfully' };
    }

    static async getLeaderboard(challengeId, category) {
        const leaderboard = await ActivityModel.getLeaderboard(challengeId, category);
        return leaderboard;
    }
}

module.exports = ActivityService;
