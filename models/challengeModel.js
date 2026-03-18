const db = require('../config/db');

class ChallengeModel {
    static async findAll() {
        const query = `SELECT * FROM challenges`;
        const [rows] = await db.query(query);
        return rows;
    }

    static async create(challengeData) {
        const { id, name, description, start_date, end_date, categories, image_url } = challengeData;
        const query = `
            INSERT INTO challenges (id, name, description, start_date, end_date, categories, image_url)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        // categories is expected to be a JSON string here (handled in service)
        const [result] = await db.query(query, [id, name, description, start_date, end_date, categories, image_url]);
        return result;
    }

    static async update(id, updates) {
        // Build dynamic query for updates
        const fields = Object.keys(updates);
        if (fields.length === 0) return null;
        
        const setClause = fields.map(field => `${field} = ?`).join(', ');
        const values = Object.values(updates);
        values.push(id);

        const query = `UPDATE challenges SET ${setClause} WHERE id = ?`;
        const [result] = await db.query(query, values);
        return result;
    }

    static async delete(id) {
        const query = `DELETE FROM challenges WHERE id = ?`;
        const [result] = await db.query(query, [id]);
        return result;
    }
}

module.exports = ChallengeModel;
