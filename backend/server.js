
// CareerTrack - Smart Job Application Tracker
// Express.js Server Entry Point

// ============================================
// 1. IMPORTS & CONFIGURATION
// ============================================

require("dotenv").config();

// Temporary DNS workaround for MongoDB Atlas
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const jobRoutes = require("./routes/jobRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// 2. MIDDLEWARE
// ============================================

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============================================
// 3. ROUTES
// ============================================

// Authentication routes
app.use("/api/auth", authRoutes);

// Job application routes
app.use("/api/jobs", jobRoutes);

// Dashboard routes
app.use("/api/dashboard", dashboardRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "CareerTrack API is running",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
  });
});

// ============================================
// 4. ERROR HANDLING
// ============================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: `Route ${req.method} ${req.path} not found`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Error:", err.name);

  const statusCode = err.status || 500;

  res.status(statusCode).json({
    status: "error",
    message:
      statusCode === 400
        ? "Invalid request"
        : "Internal server error",
  });
});

// ============================================
// 5. SERVER STARTUP
// ============================================

const startServer = async () => {
  try {
    // Validate JWT configuration
    if (!process.env.JWT_SECRET || !process.env.JWT_EXPIRE) {
      console.error("JWT configuration is missing");
      process.exit(1);
    }

    // Connect to MongoDB Atlas
    await connectDB();

    // Start Express server
    const server = app.listen(PORT);

    server.once("listening", () => {
      console.log("CareerTrack API Server Started");
      console.log("Status: Running");
      console.log(`Port: ${PORT}`);
      console.log(
        `Environment: ${process.env.NODE_ENV || "development"}`
      );
      console.log(`Health: http://localhost:${PORT}/api/health`);
      console.log(`Register: http://localhost:${PORT}/api/auth/register`);
      console.log(`Login: http://localhost:${PORT}/api/auth/login`);
      console.log(`Profile: http://localhost:${PORT}/api/auth/me`);
      console.log(`Jobs: http://localhost:${PORT}/api/jobs`);
      console.log(`Dashboard: http://localhost:${PORT}/api/dashboard/stats`);
    });

    server.on("error", (error) => {
      console.error("Server listen failed:", error.code || error.name);
      process.exit(1);
    });

  } catch (error) {
    console.error("Server startup failed:", error.name);
    process.exit(1);
  }
};



// ============================================
// 6. SHUTDOWN HANDLERS
// ============================================

if (require.main === module) {
  startServer();

  // Shutdown handlers
  process.on("SIGTERM", () => {
    console.log("SIGTERM received. Shutting down...");
    process.exit(0);
  });

  process.on("SIGINT", () => {
    console.log("SIGINT received. Shutting down...");
    process.exit(0);
  });
}

module.exports = app;