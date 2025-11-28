// index.js
const express = require('express');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();


const { generateToken, authenticateDevice } = require('./helpers/auth');
const publicRoute = require('./routes/publicRoute');
const gameRoute = require('./routes/gameRoute');
const adminRoute = require('./routes/adminRoute');

app.use(express.json());

app.use("/api/public", publicRoute);
app.use("/api/game", authenticateDevice, gameRoute);
app.use("/api/admin", adminRoute);


// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
