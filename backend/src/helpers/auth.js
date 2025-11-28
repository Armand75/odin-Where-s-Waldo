const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Generate JWT token
const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
};

const authenticateDevice = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Check for device ID in the token
    if (!decoded.deviceId) {
      return res.status(401).json({ error: "Invalid token" });
    }

    // Get device from database
    const device = await prisma.device.findUnique({
      where: { id: decoded.deviceId },
    });

    if (!device) {
      return res.status(401).json({ error: "Device not found" });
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
      return res.status(401).json({ error: "Invalid token" });
    }
    if (error.name === "TokenExpiredError") {
      // Handle token expiration to refresh the token
      const decoded = jwt.decode(token); // Decode to get the user/device info without verifying
      const device = await prisma.device.findUnique({
        where: { id: decoded.deviceId }, // Assuming deviceId is in the token
      });
      if (!device) return res.status(404).json({ message: "Device not found" });

      // Update last active timestamp
      await prisma.device.update({
        where: { id: device.id },
        data: { lastActivity: new Date() },
      });

      // Generate a new token
      const newToken = generateToken({ deviceId: device.id }); // Generate a new token for the device
      return res.json({ message: "Token refreshed!", token: newToken });
    }
    console.error("Authentication error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = { generateToken, authenticateDevice };
