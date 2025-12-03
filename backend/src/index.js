const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const multer = require("multer");
const { apiLimiter, speedLimiter } = require("./helpers/rateLimiter");



dotenv.config();

const app = express();

app.use(helmet()); // Add security headers
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json({ limit: "10mb" })); // Limit JSON payload size

// Apply rate limiting
app.use("/api", apiLimiter);
app.use("/api", speedLimiter);

// Serve uploaded images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
const publicRoutes = require("./routes/public");
const gameRoutes = require("./routes/game");
const adminRoutes = require("./routes/admin");

const { authenticateDevice } = require('./helpers/auth');


app.use("/api", publicRoutes);
app.use("/api/game", authenticateDevice, gameRoutes);
app.use("/api/admin", adminRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error("Error:", error);
  
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ error: "File too large. Max size is 10MB" });
    }
    return res.status(400).json({ error: error.message });
  }
  
  res.status(500).json({ error: "Internal server error" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📁 API: http://localhost:${PORT}/api`);
  console.log(`🏥 Health: http://localhost:${PORT}/api/health`);
});

