const ChallengeModel = require('../models/challengeModel');

class ChallengeService {
    static async getAllChallenges() {
        const challenges = await ChallengeModel.findAll();
        // parse JSON strings back to objects for frontend
        return challenges.map(c => ({
            ...c,
            categories: typeof c.categories === 'string' ? JSON.parse(c.categories) : c.categories
        }));
    }

    static async createChallenge(data) {
        // Convert categories array/object back to JSON string if it's not a string already
        const categoriesStr = typeof data.categories !== 'string' ? JSON.stringify(data.categories || []) : data.categories;
        
        const challengeData = {
            id: data.id, // e.g., CHAL2026-01 from frontend/guide
            name: data.name,
            description: data.description,
            start_date: data.start_date,
            end_date: data.end_date,
            categories: categoriesStr,
            image_url: data.image_url
        };
        await ChallengeModel.create(challengeData);
        return { message: 'Challenge created successfully', challengeId: challengeData.id };
    }

    static async updateChallenge(id, updates) {
        // Stringify categories if exist
        if (updates.categories && typeof updates.categories !== 'string') {
            updates.categories = JSON.stringify(updates.categories);
        }
        await ChallengeModel.update(id, updates);
        return { message: 'Challenge updated successfully' };
    }

    static async deleteChallenge(id) {
        await ChallengeModel.delete(id);
        return { message: 'Challenge deleted successfully' };
    }
}

module.exports = ChallengeService;
