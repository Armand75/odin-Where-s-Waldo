const express = require("express");
const router = express.Router();
const {prisma} = require("../helpers/prisma");

const { authLimiter, uploadLimiter } = require("../helpers/rateLimiter");


const multer = require("multer");
const path = require("path");
const fs = require("fs").promises;
const {
  generateAdminToken,
  hashPassword,
  comparePassword,
  authenticateAdmin
} = require("../helpers/auth");

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "..", "uploads");
fs.mkdir(uploadsDir, { recursive: true }).catch(console.error);

// Multer configuration for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error("Only image files are allowed"));
  },
});

// ============================================
// ADMIN AUTHENTICATION
// ============================================
router.post("/login", authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Find admin
    const admin = await prisma.admin.findUnique({
      where: { email }
    });

    if (!admin) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Verify password
    const validPassword = await comparePassword(password, admin.password);

    if (!validPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Generate token
    const token = generateAdminToken(admin.id);

    return res.json({
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name
      }
    });
  } catch (error) {
    console.error("Admin login error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Create additional admin
router.post("/create", authenticateAdmin, async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    // Validate password strength
    if (password.length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters" });
    }

    // Create admin
    const hashedPassword = await hashPassword(password);

    const admin = await prisma.admin.create({
      data: {
        email,
        password: hashedPassword,
        name: name || null
      }
    });

    return res.json({
      message: "Admin created successfully",
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name
      }
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({ error: "Email already exists" });
    }
    console.error("Admin creation error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// List all admins
router.get("/list", authenticateAdmin, async (req, res) => {
  try {
    const admins = await prisma.admin.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true
      },
      orderBy: { createdAt: "asc" }
    });

    return res.json({ admins });
  } catch (error) {
    console.error("List admins error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});



// Get current admin info
router.get("/me", authenticateAdmin, async (req, res) => {
  try {
    return res.json({
      admin: req.admin
    });
  } catch (error) {
    console.error("Get admin error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});


// Delete admin (requires admin authentication, cannot delete self)
router.delete("/:id", authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Cannot delete yourself
    if (id === req.admin.id) {
      return res.status(400).json({ error: "Cannot delete your own account" });
    }

    // Check if admin exists
    const admin = await prisma.admin.findUnique({
      where: { id }
    });

    if (!admin) {
      return res.status(404).json({ error: "Admin not found" });
    }

    // Delete admin
    await prisma.admin.delete({
      where: { id }
    });

    return res.json({ message: "Admin deleted successfully" });
  } catch (error) {
    console.error("Delete admin error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ============================================
// CHALLENGE MANAGEMENT
// ============================================

// Create challenge with image upload
router.post("/challenge", authenticateAdmin, uploadLimiter, upload.single("image"), async (req, res) => {
  try {
    const { title, description, imageWidth, imageHeight, characters } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: "Image is required" });
    }

    if (!title || !imageWidth || !imageHeight || !characters) {
      // Clean up uploaded file
      await fs.unlink(req.file.path).catch(console.error);
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Parse characters JSON
    let parsedCharacters;
    try {
      parsedCharacters = JSON.parse(characters);
    } catch (error) {
      // Clean up uploaded file
      await fs.unlink(req.file.path).catch(console.error);
      return res.status(400).json({ error: "Invalid characters JSON" });
    }

    if (!Array.isArray(parsedCharacters) || parsedCharacters.length === 0) {
      // Clean up uploaded file
      await fs.unlink(req.file.path).catch(console.error);
      return res.status(400).json({ error: "At least one character is required" });
    }

    // Image URL relative to server
    const imageUrl = `/uploads/${req.file.filename}`;

    // Create challenge
    const challenge = await prisma.challenge.create({
      data: {
        title,
        description: description || null,
        imageUrl,
        imageWidth: parseInt(imageWidth),
        imageHeight: parseInt(imageHeight),
        characters: {
          create: parsedCharacters.map((char) => ({
            name: char.name,
            description: char.description || null,
            x: parseFloat(char.x),
            y: parseFloat(char.y),
            radius: parseFloat(char.radius),
          })),
        },
      },
      include: {
        characters: true,
      },
    });

    return res.json(challenge);
  } catch (error) {
    console.error("Create challenge error:", error);

    // Clean up uploaded file if database operation fails
    if (req.file) {
      await fs.unlink(req.file.path).catch(console.error);
    }

    return res.status(500).json({ error: "Internal server error" });
  }
});

// Update challenge (title and description only)
router.put("/challenge/:id", authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    const challenge = await prisma.challenge.update({
      where: { id },
      data: {
        title,
        description: description || null,
      },
      include: {
        characters: true,
      },
    });

    return res.json(challenge);
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Challenge not found" });
    }
    console.error("Update challenge error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Delete challenge
router.delete("/challenge/:id", authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Get challenge to get image path
    const challenge = await prisma.challenge.findUnique({
      where: { id },
    });

    if (!challenge) {
      return res.status(404).json({ error: "Challenge not found" });
    }

    // Delete from database (cascade deletes characters, sessions, scores)
    await prisma.challenge.delete({
      where: { id },
    });

    // Delete image file
    const imagePath = path.join(__dirname, "..", challenge.imageUrl);
    await fs.unlink(imagePath).catch((err) => {
      console.error("Error deleting image file:", err);
    });

    return res.json({ message: "Challenge deleted successfully" });
  } catch (error) {
    console.error("Delete challenge error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Get all challenges (admin view - includes all data)
router.get("/challenges", authenticateAdmin, async (req, res) => {
  try {
    const challenges = await prisma.challenge.findMany({
      include: {
        characters: true, // Include all character data for admin
        _count: {
          select: {
            scores: true,
            sessions: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json(challenges);
  } catch (error) {
    console.error("Get challenges error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Get challenge stats
router.get("/challenge/:id/stats", authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const challenge = await prisma.challenge.findUnique({
      where: { id },
      include: {
        characters: true,
        _count: {
          select: {
            sessions: true,
            scores: true,
          },
        },
      },
    });

    if (!challenge) {
      return res.status(404).json({ error: "Challenge not found" });
    }

    // Get average completion time
    const scores = await prisma.score.findMany({
      where: { challengeId: id },
      select: { timeInSeconds: true },
    });

    const avgTime =
      scores.length > 0
        ? scores.reduce((sum, s) => sum + s.timeInSeconds, 0) / scores.length
        : 0;

    // Get completion rate
    const totalSessions = challenge._count.sessions;
    const completedSessions = challenge._count.scores;
    const completionRate =
      totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0;

    return res.json({
      challenge: {
        id: challenge.id,
        title: challenge.title,
        description: challenge.description,
        createdAt: challenge.createdAt,
      },
      stats: {
        totalSessions,
        completedSessions,
        completionRate: completionRate.toFixed(2),
        averageTime: avgTime.toFixed(2),
        characterCount: challenge.characters.length,
      },
    });
  } catch (error) {
    console.error("Get challenge stats error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Get dashboard stats
router.get("/dashboard", authenticateAdmin, async (req, res) => {
  try {
    const [
      totalChallenges,
      totalDevices,
      totalSessions,
      totalScores,
      recentScores,
    ] = await Promise.all([
      prisma.challenge.count(),
      prisma.device.count(),
      prisma.gameSession.count(),
      prisma.score.count(),
      prisma.score.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          challenge: {
            select: { title: true },
          },
          device: {
            select: { username: true },
          },
        },
      }),
    ]);

    return res.json({
      stats: {
        totalChallenges,
        totalDevices,
        totalSessions,
        totalScores,
        completionRate:
          totalSessions > 0
            ? ((totalScores / totalSessions) * 100).toFixed(2)
            : 0,
      },
      recentScores,
    });
  } catch (error) {
    console.error("Get dashboard error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;