const express = require("express");
const router = express.Router();
const ChallengeController = require("../controllers/challengeController");
const { verifyToken, verifyAdmin } = require("../middleware/auth");

// ==========================================
// 1. PUBLIC / USER ROUTES
// ==========================================

// USER: Melihat semua tantangan yang tersedia
// Menggunakan verifyToken agar hanya user yang login bisa melihat
router.get("/", verifyToken, ChallengeController.getAllChallenges);

// USER: Melihat detail satu tantangan (PENTING untuk halaman Detail/Register)
router.get("/:id", verifyToken, ChallengeController.getChallengeById);

// ==========================================
// 2. ADMIN ROUTES (CRUD)
// ==========================================

// ADMIN: Membuat tantangan baru
router.post("/", verifyAdmin, ChallengeController.createChallenge);

// ADMIN: Update data tantangan (Edit)
router.put("/:id", verifyAdmin, ChallengeController.updateChallenge);

// ADMIN: Menghapus tantangan
router.delete("/:id", verifyAdmin, ChallengeController.deleteChallenge);

module.exports = router;
