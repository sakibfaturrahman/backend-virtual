const express = require("express");
const router = express.Router();
const ActivityController = require("../controllers/activityController");
const LeaderboardController = require("../controllers/leaderboardController");
const { verifyToken, verifyAdmin } = require("../middleware/auth");
const upload = require("../middleware/upload");

// ==========================================
// 1. REGISTRASI CHALLENGE (USER-CHALLENGES)
// ==========================================

// [ADMIN] Ambil SEMUA pendaftar untuk monitoring admin
router.get(
  "/user-challenges",
  verifyAdmin,
  ActivityController.getAllRegistrations,
);

// [USER] Ambil data pendaftaran milik user yang sedang login
router.get(
  "/user-challenges/my",
  verifyToken,
  ActivityController.getMyRegistrations,
);

// [USER] Mendaftar ke challenge baru
router.post("/user-challenges", verifyToken, ActivityController.joinChallenge);

// [ADMIN] Verifikasi status pendaftaran peserta
router.patch(
  "/user-challenges/:id/verify",
  verifyAdmin,
  ActivityController.verifyRegistration,
);

// [ADMIN] Menghapus atau menolak pendaftaran peserta
router.delete(
  "/user-challenges/:id",
  verifyAdmin,
  ActivityController.deleteRegistration,
);

// ==========================================
// 2. AKTIVITAS (UPLOAD BUKTI & VERIFIKASI)
// ==========================================

// [ADMIN] Ambil SEMUA bukti aktivitas untuk antrian verifikasi admin
router.get("/activities", verifyAdmin, ActivityController.getAllActivities);

// [USER] Ambil riwayat aktivitas milik user yang sedang login
router.get("/activities/my", verifyToken, ActivityController.getMyActivities);

// [USER] Upload laporan aktivitas baru (Maksimal 21x upload dihandle di Service)
router.post(
  "/activities",
  verifyToken,
  upload.single("screenshot"),
  ActivityController.uploadActivity,
);

// [ADMIN] Verifikasi aktivitas (Update status & akumulasi jarak ke user_challenges)
router.patch(
  "/activities/:id/verify",
  verifyAdmin,
  ActivityController.verifyActivity,
);

// [ADMIN] Menolak bukti aktivitas dengan menyertakan alasan
router.patch(
  "/activities/:id/reject",
  verifyAdmin,
  ActivityController.rejectActivity,
);

// [ADMIN/USER] Menghapus data aktivitas (Update Terbaru)
// Logic akan otomatis mengurangi total_distance di user_challenges jika statusnya 'verified'
router.delete(
  "/activities/:id",
  verifyToken,
  ActivityController.deleteActivity,
);

// ==========================================
// 3. LEADERBOARD & WINNERS (PUBLIC)
// ==========================================

// Endpoint untuk Hall of Finishers (Mengambil Top 3 per kategori)
router.get("/leaderboard/winners", LeaderboardController.getWinners);

// Endpoint untuk Leaderboard Umum (Mengambil urutan peringkat berdasarkan kategori)
router.get("/leaderboard", LeaderboardController.getLeaderboard);

module.exports = router;
