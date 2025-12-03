const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const {prisma} = require("../helpers/prisma");

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const JWT_ADMIN_SECRET = process.env.JWT_ADMIN_SECRET || "admin-secret-key-change-in-production";


// Generate JWT token
const generateDeviceToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
};

// Generate admin token (24 hours)
const generateAdminToken = (adminId) => {
  return jwt.sign(
    { adminId, type: "admin" },
    JWT_ADMIN_SECRET,
    { expiresIn: "24h" }
  );
};

const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10);
};

// Compare password
const comparePassword = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};

// helpers/auth.js - Update authenticateDevice

const authenticateDevice = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ 
        error: "No token provided",
        code: "NO_TOKEN"
      });
    }

    const token = authHeader.split(" ")[1];

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Check for device ID in the token
    if (!decoded.deviceId) {
      return res.status(401).json({ 
        error: "Invalid token",
        code: "INVALID_TOKEN"
      });
    }

    // Get device from database
    const device = await prisma.device.findUnique({
      where: { id: decoded.deviceId },
    });

    if (!device) {
      return res.status(401).json({ 
        error: "Device not found",
        code: "DEVICE_NOT_FOUND"
      });
    }

    // Update last activity timestamp
    await prisma.device.update({
      where: { id: device.id },
      data: { lastActivity: new Date() },
    });

    // Attach device to request
    req.device = device;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ 
        error: "Invalid token",
        code: "INVALID_TOKEN"
      });
    }
    
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ 
        error: "Token expired",
        code: "TOKEN_EXPIRED"
      });
    }
    
    console.error("Authentication error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const authenticateAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No token provided" });
    }
    
    const token = authHeader.split(" ")[1];
    
    // Verify token
    const decoded = jwt.verify(token, JWT_ADMIN_SECRET);
    
    if (decoded.type !== "admin" || !decoded.adminId) {
      return res.status(403).json({ error: "Admin access required" });
    }
    
    // Get admin from database
    const admin = await prisma.admin.findUnique({
      where: { id: decoded.adminId },
      select: {
        id: true,
        name: true,
        createdAt: true
      }
    });
    
    if (!admin) {
      return res.status(401).json({ error: "Admin not found" });
    }
    
    // Attach admin to request
    req.admin = admin;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ error: "Invalid token" });
    }
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Admin session expired" });
    }
    console.error("Admin authentication error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  generateDeviceToken,
  generateAdminToken,
  hashPassword,
  comparePassword,
  authenticateDevice,
  authenticateAdmin
};