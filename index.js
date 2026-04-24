require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const mysql = require("mysql2");

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// 1. DATABASE CONFIGURATION
// ==========================================
const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

db.getConnection((err, connection) => {
  if (err) {
    console.error("Database connection failed:", err.message);
  } else {
    console.log("Database connected successfully to:", process.env.DB_NAME);
    connection.release();
  }
});

app.set("db", db);

// ==========================================
// 2. CORS SETUP (FIXED FOR NEW DOMAIN)
// ==========================================
const allowedOrigins = [
  "http://localhost:8080",
  "https://virtualchallenge.eventimeofficial.com",
  "https://virtualchallange.eventimeofficial.com", // Tambahkan versi typo sesuai folder File Manager
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Izinkan jika origin ada di daftar atau request non-browser (!origin)
      if (!origin || allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// PENTING: Menangani preflight request untuk semua route
app.options("*", cors());

// ==========================================
// 3. MIDDLEWARE
// ==========================================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Static Files (upload folder)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ==========================================
// 4. ROUTES INTEGRATION
// ==========================================
const authRoutes = require("./routes/authRoutes");
const challengeRoutes = require("./routes/challengeRoutes");
const activityRoutes = require("./routes/activityRoutes");

// Root Route check
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Love In Motion VC API",
    database_status: "Connected",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/challenges", challengeRoutes);
app.use("/api", activityRoutes);

// ==========================================
// 5. ERROR HANDLING
// ==========================================
app.use((err, req, res, next) => {
  if (err.name === "MulterError") {
    return res.status(400).json({ error: err.message });
  }
  console.error(err.stack);
  res.status(500).json({
    error: err.message || "There was an internal server error!",
  });
});

// ==========================================
// 6. START SERVER
// ==========================================
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
