const db = require("../config/db");

class ActivityModel {
  // ==========================================
  // 1. ADMIN ONLY: Dashboard & Monitoring
  // ==========================================

  static async getAllRegistrations() {
    const query = `
            SELECT 
                uc.id, uc.user_id, uc.challenge_id, uc.category, uc.status, 
                uc.joined_at, 
                u.full_name, u.email, u.phone, u.gender, u.age, u.city,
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
                a.uploaded_at, 
                u.full_name, u.email
            FROM activities a
            JOIN users u ON a.user_id = u.id
            ORDER BY a.uploaded_at DESC
        `;
    const [rows] = await db.query(query);
    return rows;
  }

  // ==========================================
  // 2. USER ONLY: Dashboard Peserta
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
                a.uploaded_at 
            FROM activities a
            WHERE a.user_id = ? 
            ORDER BY a.uploaded_at DESC
        `;
    const [rows] = await db.query(query, [userId]);
    return rows;
  }

  static async countUserActivities(userId) {
    const query = `SELECT COUNT(*) as total FROM activities WHERE user_id = ?`;
    const [rows] = await db.query(query, [userId]);
    return rows[0].total;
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
  // 4. ACTIVITY LOGIC (LOCATION & TIME)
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
      ig_link,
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
      ig_link,
      screenshot,
    ]);
    return result;
  }

  static async verifyActivity(id) {
    const [activityRows] = await db.query(
      `SELECT * FROM activities WHERE id = ?`,
      [id],
    );
    if (activityRows.length === 0) return null;
    const activity = activityRows[0];

    // Status 'verified', tanpa poin
    const query = `UPDATE activities SET status = 'verified', verified_at = NOW() WHERE id = ?`;
    await db.query(query, [id]);

    // Update akumulasi jarak saja di user_challenges
    const updateUcQuery = `
            UPDATE user_challenges 
            SET total_distance = total_distance + ?
            WHERE user_id = ? AND challenge_id = ?
        `;
    await db.query(updateUcQuery, [
      activity.distance,
      activity.user_id,
      activity.challenge_id,
    ]);

    return activity;
  }

  static async rejectActivity(id, reason) {
    const query = `UPDATE activities SET status = 'rejected', rejection_reason = ?, rejected_at = NOW() WHERE id = ?`;
    const [result] = await db.query(query, [reason, id]);
    return result;
  }

  static async deleteActivity(id) {
    const query = `DELETE FROM activities WHERE id = ?`;
    const [result] = await db.query(query, [id]);
    return result.affectedRows > 0;
  }

  // ==========================================
  // 5. LEADERBOARD & WINNERS
  // ==========================================

  static async getLeaderboard(category) {
    const query = `
            SELECT uc.user_id, u.full_name, u.city, uc.total_distance 
            FROM user_challenges uc
            JOIN users u ON uc.user_id = u.id
            WHERE uc.category = ?
            ORDER BY uc.total_distance DESC
        `;
    const [rows] = await db.query(query, [category]);
    return rows;
  }

  static async getWinnersByCategory(category) {
    const query = `
            SELECT 
                u.id as participant_id, 
                u.full_name, 
                u.city, 
                uc.total_distance as total_km
            FROM user_challenges uc
            JOIN users u ON uc.user_id = u.id
            WHERE uc.category = ? AND uc.status = 'verified'
            ORDER BY uc.total_distance DESC
            LIMIT 3
        `;
    const [rows] = await db.query(query, [category]);
    return rows;
  }
}

module.exports = ActivityModel;
