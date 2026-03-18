const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const AuthModel = require('../models/authModel');

class AuthService {
    static async registerUser(userData) {
        const { fullName, email, password, phone, city, gender, age } = userData;
        
        // Cek email eksis
        const existingUser = await AuthModel.findUserByEmail(email);
        if (existingUser) {
            throw new Error('Email already registered');
        }

        // Generate custom ID based on guide: USER{YYMM}{Random4}
        const generateId = () => {
             const date = new Date();
             const yy = String(date.getFullYear()).slice(-2);
             const mm = String(date.getMonth() + 1).padStart(2, '0');
             const random = Math.floor(1000 + Math.random() * 9000);
             return `user${yy}${mm}${random}`;
        };
        const userId = generateId();

        const hashedPassword = await bcrypt.hash(password, 10);

        await AuthModel.createUser(userId, fullName, email, hashedPassword, phone, city, gender, age);

        const token = jwt.sign({ id: userId, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '24h' });

        return {
            user: { id: userId, fullName, email, phone, city, gender, age },
            token
        };
    }

    static async loginUser(email, password) {
        const user = await AuthModel.findUserByEmail(email);
        if (!user) throw new Error('User not found');

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) throw new Error('Invalid credentials');

        const token = jwt.sign({ id: user.id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '24h' });

        return {
            user: { id: user.id, fullName: user.full_name, email: user.email },
            token
        };
    }

    static async loginAdmin(username, password) {
        const admin = await AuthModel.findAdminByUsername(username);
        if (!admin) throw new Error('Admin not found');

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) throw new Error('Invalid credentials');

        const token = jwt.sign({ id: admin.id, role: admin.role }, process.env.JWT_SECRET, { expiresIn: '24h' });

        return {
            admin: { id: admin.id, username: admin.username, fullName: admin.full_name, role: admin.role },
            token
        };
    }
}

module.exports = AuthService;
