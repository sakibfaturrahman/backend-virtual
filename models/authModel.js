const db = require('../config/db');

class AuthModel {
    static async createUser(userId, fullName, email, hashedPassword, phone, city, gender, age) {
        const query = `
            INSERT INTO users (id, full_name, email, password, phone, city, gender, age)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const [result] = await db.query(query, [userId, fullName, email, hashedPassword, phone, city, gender, age]);
        return result;
    }

    static async findUserByEmail(email) {
        const query = `SELECT * FROM users WHERE email = ?`;
        const [rows] = await db.query(query, [email]);
        return rows[0];
    }

    static async findAdminByUsername(username) {
        const query = `SELECT * FROM admins WHERE username = ?`;
        const [rows] = await db.query(query, [username]);
        return rows[0];
    }
}

module.exports = AuthModel;
