const express = require("express");

const {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
} = require("../controllers/jobController");

const {
  protect,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all job application routes
router.use(protect);

// Create and retrieve applications
router.post("/", createJob);
router.get("/", getJobs);

// Retrieve, update and delete individual applications
router.get("/:id", getJobById);
router.put("/:id", updateJob);
router.delete("/:id", deleteJob);

module.exports = router;