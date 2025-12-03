const express = require("express");
const router = express.Router();
const {prisma} = require("../helpers/prisma");


const { generateDeviceToken } = require("../helpers/auth");

const fs = require("fs");
const path = require("path");


router.get("/challenges", async (req, res) => {
  try {
    const challenges = await prisma.challenge.findMany({
      include: {
        characters: {
          select: {
            id: true,
            name: true,
            description: true
            // Don't send x, y, radius to client
          }
        },
        _count: {
          select: { scores: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });
    
    return res.json(challenges);
  } catch (error) {
    console.error("Error fetching challenges:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Get single challenge
router.get("/challenge/:id", async (req, res) => {
  const { id } = req.params;
  
  try {
    const challenge = await prisma.challenge.findUnique({
      where: { id },
      include: {
        characters: {
          select: {
            id: true,
            name: true,
            description: true
            // IMPORTANT: Don't send x, y, radius to prevent cheating
          }
        }
      }
    });
    
    if (!challenge) {
      return res.status(404).json({ error: "Challenge not found" });
    }
    
    res.json(challenge);
  } catch (error) {
    console.error("Error fetching challenge:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});


// Serve challenge image
router.get("/challenge/:id/image", async (req, res) => {
  try {
    const { id } = req.params;
    
    const challenge = await prisma.challenge.findUnique({
      where: { id },
      select: { imageUrl: true }
    });
    
    if (!challenge) {
      return res.status(404).json({ error: "Challenge not found" });
    }
    
    const imagePath = path.join(__dirname, "..", challenge.imageUrl);
    console.log("Serving image from path:", imagePath);
    
    // Check if file exists
    if (!fs.existsSync(imagePath)) {
      return res.status(404).json({ error: "Image not found" });
    }
    
    // Set proper content type based on extension
    const ext = path.extname(imagePath).toLowerCase();
    const contentTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp'
    };
    
    res.setHeader('Content-Type', contentTypes[ext] || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000'); // Cache for 1 year
    
    // Stream the file
    const fileStream = fs.createReadStream(imagePath);
    fileStream.pipe(res);
  } catch (error) {
    console.error("Error serving image:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});



// Get leaderboard
router.get("/leaderboard/:challengeId", async (req, res) => {
  const { challengeId } = req.params;
  const limit = parseInt(req.query.limit) || 10;
  
  try {
    const scores = await prisma.score.findMany({
      where: { challengeId },
      orderBy: { timeInSeconds: "asc" },
      take: limit,
      include: {
        device: {
          select: { 
            id: true,
            username: true 
          }
        }
      }
    });
    
    res.json(scores);
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Register/Get device token (anonymous by default)
router.post("/register", async (req, res) => {
  try {
    const { username } = req.body; // Optional
    
    // Create device (username is optional)
    const device = await prisma.device.create({
      data: {
        username: username || null,
        lastActivity: new Date()
      }
    });
    
    // Generate token with device ID
    const token = generateDeviceToken({ deviceId: device.id });
    
    return res.json({ 
      token,
      deviceId: device.id,
      username: device.username
    });
  } catch (error) {
    console.error("Error registering device:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// routes/public.js - Add this endpoint

// Refresh device token
router.post("/refresh-token", async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: "Token is required" });
    }

    // Decode token without verification (since it's expired)
    const decoded = jwt.decode(token);

    if (!decoded || !decoded.deviceId) {
      return res.status(400).json({ error: "Invalid token" });
    }

    // Check if device still exists
    const device = await prisma.device.findUnique({
      where: { id: decoded.deviceId },
    });

    if (!device) {
      // Device doesn't exist, create new one
      const newDevice = await prisma.device.create({
        data: {
          lastActivity: new Date(),
        },
      });

      const newToken = generateToken({ deviceId: newDevice.id });
      
      return res.json({
        token: newToken,
        deviceId: newDevice.id,
      });
    }

    // Update last activity
    await prisma.device.update({
      where: { id: device.id },
      data: { lastActivity: new Date() },
    });

    // Generate new token
    const newToken = generateToken({ deviceId: device.id });

    return res.json({
      token: newToken,
      deviceId: device.id,
      username: device.username,
    });
  } catch (error) {
    console.error("Token refresh error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;


// Public route example
// router.get("/challenges", async (req, res) => {
//   try {
//     const challenges = await prisma.challenge.findMany();
//     if (!challenges) {
//       return res.status(404).json({ error: "No challenges found" });
//     }
//     return res.json(challenges);
//   } catch (error) {
//     console.error("Error fetching challenges:", error);
//     return res.status(500).json({ error: "Internal server error" });
//   }
// });

// router.get("/challenge/:id", async (req, res) => {
//   const challengeId = parseInt(req.params.id, 10);
//   try {
//     const challenge = await prisma.challenge.findUnique({
//       where: { id: challengeId },
//     });
//     if (challenge) {
//       res.json(challenge);
//     } else {
//       res.status(404).json({ error: "Challenge not found" });
//     }
//   } catch (error) {
//     console.error("Error fetching challenge:", error);
//     res.status(500).json({ error: "Internal server error" });
//   }
// });

// router.get("/leaderboard/:challengeId", async (req, res) => {
//   const challengeId = parseInt(req.params.challengeId, 10);
//   try {
//     const leaderboard = await prisma.score.findMany({
//       where: { challengeId },
//       orderBy: { timeInSeconds: "asc" },
//       take: 10, // Top 10 scores
//     });
//     res.json(leaderboard);
//   } catch (error) {
//     console.error("Error fetching leaderboard:", error);
//     res.status(500).json({ error: "Internal server error" });
//   }
// });

// router.post("/register", async (req, res) => {
//   const { username } = req.body;
//   try {
//     if (!username) {
//       return res.status(400).json({ error: "Username is required" });
//     }
//     const device = await prisma.device.create({
//       data: { username },
//     });
//     console.log("Registered device:", device);
//     if (device) {
//       const token = generateToken(username);
//       res.json({ token });
//     }
    
//   } catch (error) {
//     if (error.code === "P2002") {
//       return res.status(409).json({ error: "Username already exists" });
//     }
//     console.error("Error registering device:", error);
//     res.status(500).json({ error: "Internal server error" });
//   }
// });


// // User login endpoint
// app.post("/login", async (req, res) => {
//   const { name } = req.body; // User provides their name

//   // Check if the user already exists in the database
//   let user = await prisma.user.findUnique({ where: { name } });

//   // If user does not exist, create a new user
//   if (!user) {
//     user = await prisma.user.create({
//       data: {
//         name,
//         lastActive: new Date(),
//       },
//     });
//   } else {
//     // Update last active timestamp
//     await prisma.user.update({
//       where: { id: user.id },
//       data: { lastActive: new Date() },
//     });
//   }

//   // Generate a JWT for the user
//   const token = generateToken(user.name);

//   // Respond with the token
//   return res.json({ token });
// });

// // Protected route example
// app.get("/protected", async (req, res) => {
//   const token = req.headers.authorization?.split(" ")[1];

//   if (!token) return res.status(401).json({ message: "No token provided" });

//   jwt.verify(token, "your_jwt_secret", async (err, decoded) => {
//     // If the token is expired, we still want to allow the user to refresh it
//     if (err) {
//       // Check if the error is a token expiration error
//       if (err.name === "TokenExpiredError") {
//         // Allow the user to refresh the token
//         const user = await prisma.user.findUnique({
//           where: { name: decoded.name },
//         });
//         if (!user) return res.status(404).json({ message: "User not found" });

//         // Update last active timestamp
//         await prisma.user.update({
//           where: { id: user.id },
//           data: { lastActive: new Date() },
//         });

//         // Generate a new token
//         const newToken = generateToken(user.name);
//         return res.json({ message: "Token refreshed!", token: newToken });
//       }
//       return res.status(401).json({ message: "Unauthorized" });
//     }

//     // Access granted; the token is valid
//     const user = await prisma.user.findUnique({
//       where: { name: decoded.name },
//     });
//     if (!user) return res.status(404).json({ message: "User not found" });

//     // Update last active timestamp
//     await prisma.user.update({
//       where: { id: user.id },
//       data: { lastActive: new Date() },
//     });

//     res.json({ message: "Protected route accessed!", userName: decoded.name });
//   });
// });
