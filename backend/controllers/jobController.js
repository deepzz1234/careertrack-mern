const mongoose = require("mongoose");
const JobApplication = require("../models/JobApplication");

// Allowed fields for creating and updating applications
const allowedFields = [
  "companyName",
  "jobTitle",
  "location",
  "jobType",
  "salary",
  "applicationDate",
  "status",
  "jobLink",
  "interviewDate",
  "notes",
];

// Extract only permitted fields
const getJobData = (body) => {
  const data = {};

  for (const field of allowedFields) {
    if (Object.hasOwn(body || {}, field)) {
      data[field] = body[field];
    }
  }

  return data;
};

// Common error handler
const handleError = (res, error) => {
  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return res.status(400).json({
      message: "Invalid job application data",
    });
  }

  console.error("Job controller error:", error.name);

  return res.status(500).json({
    message: "Internal server error",
  });
};

// 1. Create job application
const createJob = async (req, res) => {
  try {
    const job = await JobApplication.create({
      ...getJobData(req.body),
      user: req.user._id,
    });

    return res.status(201).json({
      message: "Job application created successfully",
      job,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// 2. Get all job applications
const getJobs = async (req, res) => {
  try {
    const filter = {
      user: req.user._id,
    };

    const { status, search } = req.query;

    const validStatuses = [
      "Applied",
      "Assessment",
      "Interview",
      "Selected",
      "Rejected",
      "Withdrawn",
    ];

    if (status && status !== "All") {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid application status",
        });
      }

      filter.status = status;
    }

    if (search !== undefined) {
      if (
        typeof search !== "string" ||
        search.length > 100
      ) {
        return res.status(400).json({
          message: "Invalid search query",
        });
      }

      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      if (escapedSearch) {
        filter.$or = [
          {
            companyName: {
              $regex: escapedSearch,
              $options: "i",
            },
          },
          {
            jobTitle: {
              $regex: escapedSearch,
              $options: "i",
            },
          },
        ];
      }
    }

    const jobs = await JobApplication.find(filter)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// 3. Get single job application
const getJobById = async (req, res) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        message: "Invalid job application ID",
      });
    }

    const job = await JobApplication.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!job) {
      return res.status(404).json({
        message: "Job application not found",
      });
    }

    return res.status(200).json({ job });
  } catch (error) {
    return handleError(res, error);
  }
};

// 4. Update job application
const updateJob = async (req, res) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        message: "Invalid job application ID",
      });
    }

    const updates = getJobData(req.body);

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update",
      });
    }

    const job = await JobApplication.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
      },
      {
        $set: updates,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!job) {
      return res.status(404).json({
        message: "Job application not found",
      });
    }

    return res.status(200).json({
      message: "Job application updated successfully",
      job,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// 5. Delete job application
const deleteJob = async (req, res) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        message: "Invalid job application ID",
      });
    }

    const job = await JobApplication.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!job) {
      return res.status(404).json({
        message: "Job application not found",
      });
    }

    return res.status(200).json({
      message: "Job application deleted successfully",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
};