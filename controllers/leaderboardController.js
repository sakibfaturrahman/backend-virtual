const db = require('../config/db');

exports.getLeaderboard = async (req, res) => {
    const { challengeId } = req.params;
    try {
        // Asumsi leaderboard dihitung dari total distance per user untuk sebuah challenge
        const query = `
            SELECT u.id, u.name, SUM(a.distance) as total_distance
            FROM activities a
            JOIN users u ON a.user_id = u.id
            WHERE a.challenge_id = ? AND a.status = 'verified'
            GROUP BY u.id, u.name
            ORDER BY total_distance DESC
        `;
        const [leaderboard] = await db.query(query, [challengeId]);
        res.json(leaderboard);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
