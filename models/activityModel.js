const db = require("../config/db");

class ActivityModel {
  // ==========================================
  // 1. ADMIN ONLY: Dashboard & Monitoring
  // ==========================================

  static async getAllRegistrations() {
    const query = `
            SELECT 
                uc.id, uc.user_id, uc.challenge_id, uc.category, uc.status, 
                uc.joined_at AS created_at,
                u.full_name, u.email, u.phone,
                c.name as challenge_name
            FROM user_challenges uc
            JOIN users u ON uc.user_id = u.id
            JOIN challenges c ON uc.challenge_id = c.id
            ORDER BY uc.joined_at DESC
        `;
    const [rows] = await db.query(query);
    return rows;
  }

  static async getAllActivities() {
    const query = `
            SELECT 
                a.*, 
                a.uploaded_at AS created_at,
                u.full_name 
            FROM activities a
            JOIN users u ON a.user_id = u.id
            ORDER BY a.uploaded_at DESC
        `;
    const [rows] = await db.query(query);
    return rows;
  }

  // ==========================================
  // 2. USER ONLY: Dashboard Peserta (FIX 500 ERROR)
  // ==========================================

  static async getMyRegistrations(userId) {
    const query = `
            SELECT 
                uc.*, 
                c.name as challenge_name 
            FROM user_challenges uc
            JOIN challenges c ON uc.challenge_id = c.id
            WHERE uc.user_id = ?
            ORDER BY uc.joined_at DESC
        `;
    const [rows] = await db.query(query, [userId]);
    return rows;
  }

  static async getMyActivities(userId) {
    const query = `
            SELECT 
                a.*, 
                a.uploaded_at AS created_at 
            FROM activities a
            WHERE a.user_id = ? 
            ORDER BY a.uploaded_at DESC
        `;
    const [rows] = await db.query(query, [userId]);
    return rows;
  }

  // ==========================================
  // 3. REGISTRATION LOGIC
  // ==========================================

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

  static async deleteRegistration(id) {
    const query = `DELETE FROM user_challenges WHERE id = ?`;
    const [result] = await db.query(query, [id]);
    return result.affectedRows > 0;
  }

  // ==========================================
  // 4. ACTIVITY LOGIC (PROOF UPLOAD)
  // ==========================================

  static async createActivity(activityData) {
    const {
      userId,
      challengeId,
      category,
      date,
      distance,
      location,
      time,
      igLink,
      screenshot,
    } = activityData;
    const query = `
            INSERT INTO activities (user_id, challenge_id, category, date, distance, location, time, ig_link, screenshot, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
        `;
    const [result] = await db.query(query, [
      userId,
      challengeId,
      category,
      date,
      distance,
      location,
      time,
      igLink,
      screenshot,
    ]);
    return result;
  }

  static async verifyActivity(id, points) {
    const [activityRows] = await db.query(
      `SELECT * FROM activities WHERE id = ?`,
      [id],
    );
    if (activityRows.length === 0) return null;
    const activity = activityRows[0];

    const query = `UPDATE activities SET status = 'verified', points = ?, verified_at = NOW() WHERE id = ?`;
    await db.query(query, [points, id]);

    // Update akumulasi poin dan jarak di tabel user_challenges
    const updateUcQuery = `
            UPDATE user_challenges 
            SET total_points = total_points + ?, total_distance = total_distance + ?
            WHERE user_id = ? AND challenge_id = ? AND category = ?
        `;
    await db.query(updateUcQuery, [
      points,
      activity.distance,
      activity.user_id,
      activity.challenge_id,
      activity.category,
    ]);

    return activity;
  }

  static async rejectActivity(id, reason) {
    const query = `UPDATE activities SET status = 'rejected', rejection_reason = ?, rejected_at = NOW() WHERE id = ?`;
    const [result] = await db.query(query, [reason, id]);
    return result;
  }

  // ==========================================
  // 5. LEADERBOARD
  // ==========================================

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
