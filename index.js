require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const mysql = require("mysql2");

const app = express();
const PORT = process.env.PORT || 3000;

// Konfigurasi Koneksi Database
const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Cek Koneksi Database saat aplikasi jalan
db.getConnection((err, connection) => {
  if (err) {
    console.error("Database connection failed:", err.message);
  } else {
    console.log("Database connected successfully to:", process.env.DB_NAME);
    connection.release();
  }
});

// Export db agar bisa dipakai di routes/controller
app.set("db", db);

// CORS setup mapping ke domain Virtual Challenge
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://virtualchallenge.eventimeofficial.com",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Basic Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Static Files (upload folder)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Root Route check
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Love In Motion VC API",
    database_status: "Connected",
  });
});

// Routes Integration
const authRoutes = require("./routes/authRoutes");
const challengeRoutes = require("./routes/challengeRoutes");
const activityRoutes = require("./routes/activityRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/challenges", challengeRoutes);
app.use("/api", activityRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  if (err.name === "MulterError") {
    return res.status(400).json({ error: err.message });
  }
  console.error(err.stack);
  res
    .status(500)
    .json({ error: err.message || "There was an internal server error!" });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
