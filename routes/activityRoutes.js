const express = require("express");
const router = express.Router();
const ActivityController = require("../controllers/activityController");
const LeaderboardController = require("../controllers/leaderboardController");
const { verifyToken, verifyAdmin } = require("../middleware/auth");
const upload = require("../middleware/upload");

// ==========================================
// 1. REGISTRASI CHALLENGE (USER-CHALLENGES)
// ==========================================

// [ADMIN] Ambil SEMUA pendaftar (Fix 404 di AdminDashboard)
router.get(
  "/user-challenges",
  verifyAdmin,
  ActivityController.getAllRegistrations,
);

// [USER] Ambil pendaftaran SAYA sendiri (Fix 403 & 404 di Dashboard User)
router.get(
  "/user-challenges/my",
  verifyToken,
  ActivityController.getMyRegistrations,
);

// [USER] Daftar challenge baru
router.post("/user-challenges", verifyToken, ActivityController.joinChallenge);

// [ADMIN] Verifikasi pendaftaran
router.patch(
  "/user-challenges/:id/verify",
  verifyAdmin,
  ActivityController.verifyRegistration,
);

// [ADMIN] Hapus/Tolak pendaftaran
router.delete(
  "/user-challenges/:id",
  verifyAdmin,
  ActivityController.deleteRegistration,
);

// ==========================================
// 2. AKTIVITAS (UPLOAD BUKTI)
// ==========================================

// [ADMIN] Ambil SEMUA bukti aktivitas (Fix 404 di AdminDashboard)
router.get("/activities", verifyAdmin, ActivityController.getAllActivities);

// [USER] Ambil riwayat aktivitas SAYA sendiri (Fix 404 di Dashboard User)
router.get("/activities/my", verifyToken, ActivityController.getMyActivities);

// [USER] Upload bukti baru
router.post(
  "/activities",
  verifyToken,
  upload.single("screenshot"),
  ActivityController.uploadActivity,
);

// [ADMIN] Verifikasi bukti (Kasih Poin)
router.patch(
  "/activities/:id/verify",
  verifyAdmin,
  ActivityController.verifyActivity,
);

// [ADMIN] Tolak bukti
router.patch(
  "/activities/:id/reject",
  verifyAdmin,
  ActivityController.rejectActivity,
);

// Endpoint untuk Hall of Finishers (Winners)
router.get("/leaderboard/winners", LeaderboardController.getWinners);

// Endpoint untuk Leaderboard Umum
router.get("/leaderboard", LeaderboardController.getLeaderboard);

module.exports = router;
