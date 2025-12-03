//gameRoute.js

const express = require("express");
const {prisma} = require("../helpers/prisma");
const { authenticateDevice } = require("../helpers/auth");
const { gameActionLimiter } = require("../helpers/rateLimiter");


const router = express.Router();



router.post("/start", async (req, res) => {
  try {
    const { challengeId } = req.body;
    const deviceId = req.device.id; // From authenticateDevice middleware
    
    if (!challengeId) {
      return res.status(400).json({ error: "Challenge ID is required" });
    }
    
    // Verify challenge exists
    const challenge = await prisma.challenge.findUnique({
      where: { id: challengeId }
    });
    
    if (!challenge) {
      return res.status(404).json({ error: "Challenge not found" });
    }
    
    // Create game session
    const session = await prisma.gameSession.create({
      data: {
        deviceId,
        challengeId,
        startTime: new Date()
      }
    });
    
    return res.json({ 
      sessionId: session.id,
      startTime: session.startTime
    });
  } catch (error) {
    console.error("Error starting game:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Verify character click
router.post("/verify", authenticateDevice, gameActionLimiter, async (req, res) => {
  try {
    const { sessionId, characterId, clickXPercent, clickYPercent } = req.body;
    const deviceId = req.device.id;
    
    // Validate input
    if (!sessionId || !characterId || clickXPercent === undefined || clickYPercent === undefined) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    
    // Get session with challenge and characters
    const session = await prisma.gameSession.findUnique({
      where: { id: sessionId },
      include: {
        challenge: {
          include: { characters: true }
        }
      }
    });
    
    // Verify session belongs to this device
    if (!session || session.deviceId !== deviceId) {
      return res.status(404).json({ error: "Session not found" });
    }
    
    // Check if game already completed
    if (session.endTime) {
      return res.status(400).json({ error: "Game already completed" });
    }
    
    // Find the character
    const character = session.challenge.characters.find(c => c.id === characterId);
    
    if (!character) {
      return res.status(404).json({ error: "Character not found" });
    }
    
    // Check if already found
    const alreadyFound = await prisma.foundCharacter.findUnique({
      where: {
        sessionId_characterId: {
          sessionId,
          characterId
        }
      }
    });
    
    if (alreadyFound) {
      return res.json({
        correct: true,
        alreadyFound: true,
        character: {
          id: character.id,
          name: character.name,
          x: character.x,
          y: character.y,
          radius: character.radius
        }
      });
    }
    
    // Calculate distance in percentage space
    const dx = clickXPercent - character.x;
    const dy = clickYPercent - character.y;
    
    // Convert to pixels for distance calculation
    // We need to maintain aspect ratio, so use original image dimensions
    const originalWidth = session.challenge.imageWidth;
    const originalHeight = session.challenge.imageHeight;
    
    const dxPixels = (dx / 100) * originalWidth;
    const dyPixels = (dy / 100) * originalHeight;
    
    const distance = Math.sqrt(dxPixels * dxPixels + dyPixels * dyPixels);
    
    const correct = distance <= character.radius;
    
    if (correct) {
      // Mark character as found
      await prisma.foundCharacter.create({
        data: {
          sessionId,
          characterId,
          foundAt: new Date()
        }
      });
      
      // Check if all characters found
      const foundCount = await prisma.foundCharacter.count({
        where: { sessionId }
      });
      
      const totalCharacters = session.challenge.characters.length;
      
      if (foundCount === totalCharacters) {
        // Game completed
        await prisma.gameSession.update({
          where: { id: sessionId },
          data: { endTime: new Date() }
        });
        
        return res.json({
          correct: true,
          gameCompleted: true,
          character: {
            id: character.id,
            name: character.name,
            x: character.x,
            y: character.y,
            radius: character.radius
          },
          totalTime: Math.floor((new Date() - session.startTime) / 1000)
        });
      }
    }
    
    return res.json({
      correct,
      character: correct ? {
        id: character.id,
        name: character.name,
        x: character.x,
        y: character.y,
        radius: character.radius
      } : null,
      foundCount: correct ? await prisma.foundCharacter.count({ where: { sessionId } }) : undefined
    });
  } catch (error) {
    console.error("Error verifying click:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Submit score
router.post("/score", async (req, res) => {
  try {
    const { sessionId, username } = req.body;
    const deviceId = req.device.id;
    
    if (!sessionId) {
      return res.status(400).json({ error: "Session ID is required" });
    }
    
    // Get session
    const session = await prisma.gameSession.findUnique({
      where: { id: sessionId },
      include: {
        challenge: {
          include: { characters: true }
        }
      }
    });
    
    // Verify session
    if (!session || session.deviceId !== deviceId) {
      return res.status(404).json({ error: "Session not found" });
    }
    
    if (!session.endTime) {
      return res.status(400).json({ error: "Game not completed" });
    }
    
    // Check if score already submitted
    const existingScore = await prisma.score.findUnique({
      where: { sessionId }
    });
    
    if (existingScore) {
      return res.json({ 
        score: existingScore,
        message: "Score already submitted"
      });
    }
    
    // Calculate time in seconds
    const timeInSeconds = Math.floor((session.endTime - session.startTime) / 1000);
    
    // Create score
    const score = await prisma.score.create({
      data: {
        sessionId,
        deviceId,
        challengeId: session.challengeId,
        username: username || req.device.username || "Anonymous",
        timeInSeconds
      }
    });
    
    // Optionally update device username if provided
    if (username && !req.device.username) {
      await prisma.device.update({
        where: { id: deviceId },
        data: { username }
      });
    }
    
    return res.json({ score });
  } catch (error) {
    console.error("Error submitting score:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Get session details
router.get("/session/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deviceId = req.device.id;
    
    const session = await prisma.gameSession.findUnique({
      where: { id },
      include: {
        challenge: {
          select: {
            id: true,
            title: true,
            imageUrl: true
          }
        },
        foundCharacters: {
          include: {
            character: {
              select: {
                id: true,
                name: true,
                description: true
              }
            }
          }
        },
        score: true
      }
    });
    
    if (!session || session.deviceId !== deviceId) {
      return res.status(404).json({ error: "Session not found" });
    }
    
    return res.json(session);
  } catch (error) {
    console.error("Error fetching session:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Claim device with username
router.post("/device/claim", async (req, res) => {
  try {
    const { username } = req.body;
    const deviceId = req.device.id;
    
    if (!username) {
      return res.status(400).json({ error: "Username is required" });
    }
    
    // Check if username already taken by another device
    const existingDevice = await prisma.device.findFirst({
      where: {
        username,
        id: { not: deviceId }
      }
    });
    
    if (existingDevice) {
      return res.status(409).json({ error: "Username already taken" });
    }
    
    // Update device
    const device = await prisma.device.update({
      where: { id: deviceId },
      data: { username }
    });
    
    return res.json({ 
      device: {
        id: device.id,
        username: device.username
      }
    });
  } catch (error) {
    console.error("Error claiming device:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Get current device info
router.get("/device/me", async (req, res) => {
  try {
    const deviceId = req.device.id;
    
    const device = await prisma.device.findUnique({
      where: { id: deviceId },
      include: {
        scores: {
          orderBy: { createdAt: "desc" },
          take: 10,
          include: {
            challenge: {
              select: { 
                id: true,
                title: true 
              }
            }
          }
        },
        _count: {
          select: {
            sessions: true,
            scores: true
          }
        }
      }
    });
    
    return res.json({ device });
  } catch (error) {
    console.error("Error fetching device:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;