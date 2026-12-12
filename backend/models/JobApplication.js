const mongoose = require("mongoose");

const jobApplicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: 100,
    },

    jobTitle: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
      maxlength: 100,
    },

    location: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    jobType: {
      type: String,
      enum: [
        "Full-time",
        "Part-time",
        "Internship",
        "Contract",
        "Other",
      ],
      default: "Full-time",
    },

    salary: {
      type: String,
      trim: true,
      maxlength: 50,
      default: "",
    },

    applicationDate: {
      type: Date,
      default: Date.now,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "Applied",
        "Assessment",
        "Interview",
        "Selected",
        "Rejected",
        "Withdrawn",
      ],
      default: "Applied",
    },

    jobLink: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: "",
      validate: {
        validator: function (value) {
          if (!value) return true;

          try {
            const url = new URL(value);
            return ["http:", "https:"].includes(
              url.protocol
            );
          } catch {
            return false;
          }
        },
        message: "Invalid job URL",
      },
    },

    interviewDate: {
      type: Date,
      default: null,
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

jobApplicationSchema.index({
  user: 1,
  status: 1,
});

module.exports = mongoose.model(
  "JobApplication",
  jobApplicationSchema
);