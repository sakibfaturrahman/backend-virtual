const ChallengeModel = require("../models/challengeModel");

class ChallengeService {
  // [USER/ADMIN] Ambil semua tantangan
  static async getAllChallenges() {
    const challenges = await ChallengeModel.findAll();
    // Parse JSON strings back to objects for frontend (agar bisa di-map di UI)
    return challenges.map((c) => ({
      ...c,
      categories:
        typeof c.categories === "string"
          ? JSON.parse(c.categories)
          : c.categories || [],
    }));
  }

  // [USER/ADMIN] Ambil detail satu tantangan (FIX 500/503)
  static async getChallengeById(id) {
    const challenge = await ChallengeModel.findById(id);
    if (!challenge) return null;

    // Pastikan categories di-parse ke JSON object/array
    return {
      ...challenge,
      categories:
        typeof challenge.categories === "string"
          ? JSON.parse(challenge.categories)
          : challenge.categories || [],
    };
  }

  // [ADMIN] Membuat tantangan baru
  static async createChallenge(data) {
    // Convert categories array/object back to JSON string untuk simpan di DB
    const categoriesStr =
      typeof data.categories !== "string"
        ? JSON.stringify(data.categories || [])
        : data.categories;

    const challengeData = {
      id: data.id,
      name: data.name,
      description: data.description,
      start_date: data.start_date,
      end_date: data.end_date,
      categories: categoriesStr,
      image_url: data.image_url,
      status: data.status || "active",
    };

    await ChallengeModel.create(challengeData);
    return {
      message: "Challenge created successfully",
      challengeId: challengeData.id,
    };
  }

  // [ADMIN] Update data tantangan
  static async updateChallenge(id, updates) {
    // Stringify categories if exist agar valid masuk ke kolom JSON/TEXT
    if (updates.categories && typeof updates.categories !== "string") {
      updates.categories = JSON.stringify(updates.categories);
    }

    await ChallengeModel.update(id, updates);
    return { message: "Challenge updated successfully" };
  }

  // [ADMIN] Menghapus tantangan
  static async deleteChallenge(id) {
    await ChallengeModel.delete(id);
    return { message: "Challenge deleted successfully" };
  }
}

module.exports = ChallengeService;
