const AuthService = require('../services/authService');

class AuthController {
    static async register(req, res) {
        try {
            const result = await AuthService.registerUser(req.body);
            res.status(201).json(result);
        } catch (error) {
            if (error.message === 'Email already registered') {
                return res.status(400).json({ error: error.message });
            }
            res.status(500).json({ error: error.message });
        }
    }

    static async loginUser(req, res) {
        try {
            const { email, password } = req.body;
            if(!email || !password) return res.status(400).json({ error: "Email and password are required" });

            const result = await AuthService.loginUser(email, password);
            res.json(result);
        } catch (error) {
            if (error.message === 'User not found' || error.message === 'Invalid credentials') {
                 return res.status(401).json({ error: error.message });
            }
            res.status(500).json({ error: error.message });
        }
    }

    static async loginAdmin(req, res) {
        try {
            const { username, password } = req.body;
            if(!username || !password) return res.status(400).json({ error: "Username and password are required" });

            const result = await AuthService.loginAdmin(username, password);
            res.json(result);
        } catch (error) {
            if (error.message === 'Admin not found' || error.message === 'Invalid credentials') {
                 return res.status(401).json({ error: error.message });
            }
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = AuthController;
