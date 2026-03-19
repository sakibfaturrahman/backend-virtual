// Menggunakan bcryptjs untuk stabilitas di Shared Hosting (Hostinger)
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const AuthModel = require("../models/authModel");

class AuthService {
  static async registerUser(userData) {
    const { fullName, email, password, phone, city, gender, age } = userData;

    const existingUser = await AuthModel.findUserByEmail(email);
    if (existingUser) {
      throw new Error("Email already registered");
    }

    const generateId = () => {
      const date = new Date();
      const yy = String(date.getFullYear()).slice(-2);
      const mm = String(date.getMonth() + 1).padStart(2, "0");
      const random = Math.floor(1000 + Math.random() * 9000);
      return `user${yy}${mm}${random}`;
    };
    const userId = generateId();

    const hashedPassword = await bcrypt.hash(password, 10);

    await AuthModel.createUser(
      userId,
      fullName,
      email,
      hashedPassword,
      phone,
      city,
      gender,
      age,
    );

    const token = jwt.sign(
      { id: userId, role: "user" },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    return {
      user: { id: userId, fullName, email, phone, city, gender, age },
      token,
    };
  }

  static async loginUser(email, password) {
    const user = await AuthModel.findUserByEmail(email);

    // DEBUG LOG
    if (!user) {
      console.error(
        `[Login Error] User dengan email ${email} tidak ditemukan di database.`,
      );
      throw new Error("User not found");
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      console.error(`[Login Error] Password salah untuk user: ${email}`);
      console.log(`[Debug] Password Input: ${password}`);
      console.log(`[Debug] Hash di DB: ${user.password}`);
      throw new Error("Invalid credentials");
    }

    const token = jwt.sign(
      { id: user.id, role: "user" },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    return {
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
      },
      token,
    };
  }

  static async loginAdmin(username, password) {
    // 1. Cari admin
    const admin = await AuthModel.findAdminByUsername(username);

    // DEBUG LOG
    if (!admin) {
      console.error(`[Admin Login] Username "${username}" tidak ditemukan.`);
      throw new Error("Admin not found");
    }

    // 2. Bandingkan Password
    // Trim password untuk menghindari spasi tak sengaja
    const isMatch = await bcrypt.compare(
      password.trim(),
      admin.password.trim(),
    );

    if (!isMatch) {
      console.error(`[Admin Login] Password salah untuk admin: ${username}`);
      console.log(`[Debug] Password Input: ${password}`);
      console.log(`[Debug] Hash di DB: ${admin.password}`);
      throw new Error("Invalid credentials");
    }

    // 3. Cek JWT_SECRET
    if (!process.env.JWT_SECRET) {
      console.error(
        "[Critical Error] JWT_SECRET tidak terdefinisi di Environment Variables!",
      );
      throw new Error("Server configuration error");
    }

    const token = jwt.sign(
      { id: admin.id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    console.log(`[Success] Admin ${username} berhasil login.`);

    return {
      admin: {
        id: admin.id,
        username: admin.username,
        fullName: admin.full_name,
        role: admin.role,
      },
      token,
    };
  }
}

module.exports = AuthService;
