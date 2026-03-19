require("dotenv").config();
const bcrypt = require("bcryptjs");
const db = require("./config/db"); // Pastikan path ke config DB sudah benar

async function createAdmin(user, pass, name) {
  try {
    const username = user || "admin_utama";
    const password = pass || "iniakunadmin123";
    const fullName = name || "Super Admin Event";
    const role = "superadmin";

    console.log(`\n--- Proses Pembuatan Akun Admin ---`);
    console.log(`Mengecek username: ${username}...`);

    // 1. Cek duplikasi
    const [existing] = await db.query(
      "SELECT * FROM admins WHERE username = ?",
      [username],
    );

    if (existing.length > 0) {
      console.log("❌ GAGAL: Username sudah terdaftar di database.");
      process.exit(0);
    }

    // 2. Hash Password (Menggunakan bcryptjs agar sinkron dengan AuthService)
    console.log("Hashing password...");
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Insert ke Database
    await db.query(
      "INSERT INTO admins (username, password, full_name, role) VALUES (?, ?, ?, ?)",
      [username, hashedPassword, fullName, role],
    );

    console.log("✅ BERHASIL: Admin baru telah dibuat!");
    console.log(`-----------------------------------`);
    console.log(`Username : ${username}`);
    console.log(`Password : ${password}`);
    console.log(`-----------------------------------\n`);

    process.exit(0);
  } catch (error) {
    console.error("❌ ERROR:", error.message);
    process.exit(1);
  }
}

// Jalankan fungsi
// Anda bisa mengubah argumen di bawah ini: (username, password, nama)
createAdmin("sakib_admin", "iniakunadmin123", "Sakib Faturrahman");
