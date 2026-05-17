const express = require("express");
const JobRequest = require("../models/JobRequest");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.status) filter.status = req.query.status;

    const jobs = await JobRequest.find(filter)
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const job = await JobRequest.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email");
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json(job);
  } catch (err) {
    next(err);
  }
});

router.post("/", protect, async (req, res, next) => {
  try {
    const { title, description } = req.body;
    if (!title || !description) {
      return res
        .status(400)
        .json({ message: "Title and description are required" });
    }
    const job = await JobRequest.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(job);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", protect, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status || !["Open", "In Progress", "Closed"].includes(status)) {
      return res
        .status(400)
        .json({ message: "Status must be Open, In Progress, or Closed" });
    }
    const job = await JobRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json(job);
  } catch (err) {
    next(err);
  }
});

router.post("/:id/accept", protect, async (req, res, next) => {
  try {
    const job = await JobRequest.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.status !== "Open") {
      return res.status(400).json({ message: "Job is not open for acceptance" });
    }
    if (job.assignedTo) {
      return res.status(400).json({ message: "Job already accepted by another provider" });
    }
    job.assignedTo = req.user._id;
    job.status = "In Progress";
    await job.save();
    const populated = await JobRequest.findById(job._id)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email");
    res.json(populated);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", protect, async (req, res, next) => {
  try {
    const job = await JobRequest.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.createdBy?.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to delete this job" });
    }
    await JobRequest.findByIdAndDelete(req.params.id);
    res.json({ message: "Job deleted" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
