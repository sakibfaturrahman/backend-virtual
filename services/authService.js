// Menggunakan bcryptjs untuk stabilitas di Shared Hosting (Hostinger)
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const AuthModel = require("../models/authModel");
const ActivityModel = require("../models/activityModel"); // Import ActivityModel untuk joinChallenge

class AuthService {
  static async registerUser(userData) {
    // Tambahkan challengeId dari payload register
    const { fullName, email, password, phone, city, gender, age, challengeId } =
      userData;

    // 1. Cek apakah email sudah ada
    const existingUser = await AuthModel.findUserByEmail(email);
    if (existingUser) {
      throw new Error("Email already registered");
    }

    // 2. Generate Custom User ID
    const generateId = () => {
      const date = new Date();
      const yy = String(date.getFullYear()).slice(-2);
      const mm = String(date.getMonth() + 1).padStart(2, "0");
      const random = Math.floor(1000 + Math.random() * 9000);
      return `user${yy}${mm}${random}`;
    };
    const userId = generateId();

    // 3. Hash Password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Simpan ke tabel users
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

    // 5. ATOMIC LOGIC: Otomatis daftarkan ke challenge yang dipilih
    // Jika ada challengeId yang dikirim, langsung eksekusi joinChallenge
    if (challengeId) {
      try {
        // Ambil data challenge untuk mendapatkan kategori (jika perlu)
        // Atau langsung panggil model activity untuk insert ke user_challenges
        await ActivityModel.joinChallenge(userId, challengeId);
        console.log(
          `[Register] User ${userId} otomatis terdaftar di challenge ${challengeId}`,
        );
      } catch (err) {
        console.error(
          `[Register Error] Gagal mendaftarkan user ke challenge:`,
          err.message,
        );
        // Kita tidak throw error di sini agar akun user tetap berhasil dibuat
        // meskipun pendaftaran challenge-nya gagal
      }
    }

    // 6. Generate JWT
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

    if (!user) {
      console.error(
        `[Login Error] User dengan email ${email} tidak ditemukan.`,
      );
      throw new Error("User not found");
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      console.error(`[Login Error] Password salah untuk user: ${email}`);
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
        status: user.status, // Menambahkan status (misal: verified/pending/rejected)
      },
      token,
    };
  }

  static async loginAdmin(username, password) {
    const admin = await AuthModel.findAdminByUsername(username);

    if (!admin) {
      console.error(`[Admin Login] Username "${username}" tidak ditemukan.`);
      throw new Error("Admin not found");
    }

    const isMatch = await bcrypt.compare(
      password.trim(),
      admin.password.trim(),
    );

    if (!isMatch) {
      console.error(`[Admin Login] Password salah untuk admin: ${username}`);
      throw new Error("Invalid credentials");
    }

    if (!process.env.JWT_SECRET) {
      console.error("[Critical Error] JWT_SECRET tidak terdefinisi!");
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
