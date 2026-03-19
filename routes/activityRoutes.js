const express = require("express");
const router = express.Router();
const ActivityController = require("../controllers/activityController");
const { verifyToken, verifyAdmin } = require("../middleware/auth");
const upload = require("../middleware/upload");

// User Challenge Registration
// TAMBAHKAN INI (GET): Agar dashboard admin bisa memuat list peserta (404 fix)
router.get(
  "/user-challenges",
  verifyAdmin,
  ActivityController.getAllRegistrations,
);

router.post("/user-challenges", verifyToken, ActivityController.joinChallenge);
router.patch(
  "/user-challenges/:id/verify",
  verifyAdmin,
  ActivityController.verifyRegistration,
);

// TAMBAHKAN INI (DELETE): Agar tombol "Reject" di dashboard admin berfungsi
router.delete(
  "/user-challenges/:id",
  verifyAdmin,
  ActivityController.deleteRegistration,
);

// Activities
router.post(
  "/activities",
  verifyToken,
  upload.single("screenshot"),
  ActivityController.uploadActivity,
);
router.patch(
  "/activities/:id/verify",
  verifyAdmin,
  ActivityController.verifyActivity,
);
router.patch(
  "/activities/:id/reject",
  verifyAdmin,
  ActivityController.rejectActivity,
);

// Leaderboard
router.get(
  "/leaderboard/:challengeId/:category",
  ActivityController.getLeaderboard,
);

module.exports = router;
