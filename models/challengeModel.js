const db = require("../config/db");

class ChallengeModel {
  // Ambil Semua Tantangan
  static async findAll() {
    const query = `SELECT * FROM challenges ORDER BY start_date DESC`;
    const [rows] = await db.query(query);

    // Memastikan field categories diparsing kembali menjadi array jika disimpan sebagai string/text
    return rows.map((challenge) => {
      if (typeof challenge.categories === "string") {
        try {
          challenge.categories = JSON.parse(challenge.categories);
        } catch (e) {
          challenge.categories = [];
        }
      }
      return challenge;
    });
  }

  // Cari Satu Tantangan berdasarkan ID
  static async findById(id) {
    const query = `SELECT * FROM challenges WHERE id = ?`;
    const [rows] = await db.query(query, [id]);
    if (rows.length === 0) return null;

    const challenge = rows[0];
    if (typeof challenge.categories === "string") {
      challenge.categories = JSON.parse(challenge.categories);
    }
    return challenge;
  }

  // Membuat Tantangan Baru
  static async create(challengeData) {
    const {
      id,
      name,
      description,
      start_date,
      end_date,
      categories,
      image_url,
    } = challengeData;

    // Pastikan categories adalah string JSON sebelum masuk ke database
    const categoriesString = Array.isArray(categories)
      ? JSON.stringify(categories)
      : categories;

    const query = `
            INSERT INTO challenges (id, name, description, start_date, end_date, categories, image_url, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
        `;

    const [result] = await db.query(query, [
      id,
      name,
      description,
      start_date,
      end_date,
      categoriesString,
      image_url,
    ]);
    return result;
  }

  // Update Tantangan (Dynamic)
  static async update(id, updates) {
    const fields = Object.keys(updates);
    if (fields.length === 0) return null;

    // Jika ada field categories, pastikan di-string-kan
    if (updates.categories && Array.isArray(updates.categories)) {
      updates.categories = JSON.stringify(updates.categories);
    }

    const setClause = fields.map((field) => `${field} = ?`).join(", ");
    const values = Object.values(updates);
    values.push(id);

    const query = `UPDATE challenges SET ${setClause} WHERE id = ?`;
    const [result] = await db.query(query, values);
    return result;
  }

  // Hapus Tantangan
  static async delete(id) {
    // Penting: Hapus tantangan ini akan memicu error jika ada user_challenges yang terikat (Foreign Key)
    // Pastikan di database menggunakan ON DELETE CASCADE atau hapus manual relasinya
    const query = `DELETE FROM challenges WHERE id = ?`;
    const [result] = await db.query(query, [id]);
    return result;
  }
}

module.exports = ChallengeModel;
