const db = require('../config/db');

class ActivityModel {
    // ---- User Challenges (Registration to Challenge) ----
    static async joinChallenge(userId, challengeId, category) {
        const query = `
            INSERT INTO user_challenges (user_id, challenge_id, category, status)
            VALUES (?, ?, ?, 'pending')
        `;
        const [result] = await db.query(query, [userId, challengeId, category]);
        return result;
    }

    static async verifyRegistration(id) {
        const query = `UPDATE user_challenges SET status = 'verified' WHERE id = ?`;
        const [result] = await db.query(query, [id]);
        return result;
    }

    // ---- Activities (Upload Proof) ----
    static async createActivity(activityData) {
        const { userId, challengeId, category, date, distance, location, time, igLink, screenshot } = activityData;
        const query = `
            INSERT INTO activities (user_id, challenge_id, category, date, distance, location, time, ig_link, screenshot, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
        `;
        const [result] = await db.query(query, [userId, challengeId, category, date, distance, location, time, igLink, screenshot]);
        return result;
    }

    static async verifyActivity(id, points) {
        // Find activity to update user_challenges points and distance
        const [activityRows] = await db.query(`SELECT * FROM activities WHERE id = ?`, [id]);
        if (activityRows.length === 0) return null;
        const activity = activityRows[0];

        // 1. Update activity status
        const query = `UPDATE activities SET status = 'verified', points = ?, verified_at = NOW() WHERE id = ?`;
        await db.query(query, [points, id]);

        // 2. Add points & distance to user_challenges leaderboard
        const updateUcQuery = `
            UPDATE user_challenges 
            SET total_points = total_points + ?, total_distance = total_distance + ?
            WHERE user_id = ? AND challenge_id = ? AND category = ?
        `;
        await db.query(updateUcQuery, [points, activity.distance, activity.user_id, activity.challenge_id, activity.category]);

        return activity;
    }

    static async rejectActivity(id, reason) {
        const query = `UPDATE activities SET status = 'rejected', rejection_reason = ?, rejected_at = NOW() WHERE id = ?`;
        const [result] = await db.query(query, [reason, id]);
        return result;
    }

    // ---- Leaderboard ----
    static async getLeaderboard(challengeId, category) {
        const query = `
            SELECT uc.user_id, u.full_name, uc.total_points, uc.total_distance 
            FROM user_challenges uc
            JOIN users u ON uc.user_id = u.id
            WHERE uc.challenge_id = ? AND uc.category = ?
            ORDER BY uc.total_points DESC, uc.total_distance DESC
        `;
        const [rows] = await db.query(query, [challengeId, category]);
        return rows;
    }
}

module.exports = ActivityModel;
