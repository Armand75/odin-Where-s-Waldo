# Where's Waldo - Full Stack Game

A modern, full-stack implementation of the classic "Where's Waldo" game with React frontend and Express/PostgreSQL backend. Create custom challenges, track high scores, and compete on the leaderboard!

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![PostgreSQL](https://img.shields.io/badge/postgresql-%3E%3D14.0-blue)

## 🎮 Features

### For Players
- 🎯 **Interactive Gameplay** - Click to find hidden characters in detailed images
- ⏱️ **Time Tracking** - Race against the clock to find all characters
- 🏆 **Leaderboards** - Compete for the fastest completion times
- 📱 **Responsive Design** - Play on desktop, tablet, or mobile
- 👤 **Anonymous Play** - No login required to play
- 🎨 **Multiple Challenges** - Choose from various difficulty levels

### For Admins
- 🔐 **Secure Admin Panel** - Create and manage challenges
- 📸 **Image Upload** - Upload custom challenge images
- 🎯 **Visual Character Mapping** - Click to set character positions
- 📊 **Dashboard Analytics** - View statistics and player activity
- 👥 **Admin Management** - Create additional admin accounts
- 🗑️ **Challenge Management** - Edit and delete challenges

### Security Features
- 🔒 **JWT Authentication** - Secure device and admin tokens
- 🛡️ **Rate Limiting** - Prevents abuse and DDoS attacks
- 🔐 **Password Hashing** - Bcrypt encryption for passwords

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **Prisma ORM** - Database toolkit
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File uploads

### Frontend
- **React** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Radix UI** - Component primitives
- **Lucide React** - Icons

## 📋 Prerequisites

- Node.js >= 18.0.0
- SQLite3
- npm or yarn

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/wheres-waldo.git
cd wheres-waldo
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

### 3. Configure Environment Variables

Edit `backend/.env`:
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/wheres_waldo?schema=public"

# JWT Secrets (MUST be at least 32 characters)
JWT_SECRET="your-super-secret-jwt-key-change-this-minimum-32-chars"
JWT_ADMIN_SECRET="admin-secret-key-change-this-in-production-min-32-chars"

# Server
PORT=3000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173


```

### 4. Database Setup
```bash

# Run migrations
npm run prisma:migrate

# Generate Prisma client
npm run prisma:generate
```

### 5. Create Super Admin
```bash
npm run prisma:seed
```

Follow the prompts to create your first admin account:
- Enter email address
- Enter name (optional)
- Enter password (minimum 8 characters)
- Confirm password

### 6. Start Backend Server
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

Server will run at `http://localhost:3000`

### 7. Frontend Setup
```bash
cd ../frontend

# Install dependencies
npm install

# Create environment file
echo "VITE_API_URL=http://localhost:3000/api" > .env

# Start development server
npm run dev
```

Frontend will run at `http://localhost:5173`

## 📁 Project Structure
```
wheres-waldo/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Database schema
│   │   └── seed.js                # Admin creation script
│   ├── routes/
│   │   ├── public.js              # Public endpoints
│   │   ├── game.js                # Game endpoints
│   │   └── admin.js               # Admin endpoints
│   ├── helpers/
│   │   ├── auth.js                # Authentication middleware
│   │   ├── rateLimiter.js         # Rate limiting configuration
│   ├── uploads/                   # Uploaded challenge images
│   ├── server.js                  # Express server
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                # Reusable UI components
│   │   │   ├── AdminPanel.jsx
│   │   │   ├── AdminLogin.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── ChallengeList.jsx
│   │   │   ├── ChallengeManager.jsx
│   │   │   ├── CreateChallengeDialog.jsx
│   │   │   ├── GameTimer.jsx
│   │   │   ├── GameAlert.jsx
│   │   │   ├── Leaderboard.jsx
│   │   │   ├── VictoryDialog.jsx
│   │   │   └── UsernameDialog.jsx
│   │   ├── api.js                 # API service layer
│   │   ├── App.jsx                # Main application
│   │   └── main.jsx               # Entry point
│   ├── public/
│   ├── package.json
│   └── .env
│
└── README.md
```

## 🎯 Usage

### For Players

1. **Browse Challenges**
   - Visit the homepage
   - View available challenges with preview images
   - See character count and play statistics

2. **Play a Challenge**
   - Click "Play Challenge" on any challenge
   - Click "Start Game" to begin timing
   - Click on characters when you find them
   - Select the character name from the dropdown
   - Complete all characters as fast as possible

3. **Submit Score**
   - Enter your username when prompted
   - View your ranking on the leaderboard
   - Play again to improve your time

### For Admins

1. **Login**
   - Click "Admin" button in top right
   - Enter your email and password
   - Access the admin panel

2. **Create a Challenge**
   - Go to "Challenges" tab
   - Click "New Challenge"
   - Upload an image (max 10MB)
   - Enter challenge title and description
   - Click on the image to set character positions
   - Add character details (name, description, radius)
   - Submit to create

3. **Manage Challenges**
   - View all challenges with statistics
   - Delete challenges as needed
   - Monitor player activity

4. **Manage Admins**
   - Go to "Admins" tab
   - Create new admin accounts
   - View all admin accounts
   - Remove admin access

## 🔌 API Documentation

### Public Endpoints

#### Get All Challenges
```http
GET /api/challenges
```
Returns list of all challenges with character info (positions hidden).

#### Get Single Challenge
```http
GET /api/challenge/:id
```
Returns challenge details with character names (positions hidden).

#### Get Challenge Image
```http
GET /api/challenge/:id/image
```
Returns the challenge image file.

#### Get Leaderboard
```http
GET /api/leaderboard/:challengeId?limit=10
```
Returns top scores for a challenge.

#### Register Device
```http
POST /api/register
Content-Type: application/json

{
  "username": "player123" // optional
}
```
Returns device token for gameplay.

#### Refresh Token
```http
POST /api/refresh-token
Content-Type: application/json

{
  "token": "expired_token"
}
```
Returns new device token.

### Game Endpoints (Requires Device Token)

#### Start Game Session
```http
POST /api/game/start
Authorization: Bearer {device_token}
Content-Type: application/json

{
  "challengeId": "challenge_id"
}
```

#### Verify Click
```http
POST /api/game/verify
Authorization: Bearer {device_token}
Content-Type: application/json

{
  "sessionId": "session_id",
  "characterId": "character_id",
  "clickXPercent": 45.5,
  "clickYPercent": 30.2
}
```

#### Submit Score
```http
POST /api/game/score
Authorization: Bearer {device_token}
Content-Type: application/json

{
  "sessionId": "session_id",
  "username": "player123"
}
```

### Admin Endpoints (Requires Admin Token)

#### Admin Login
```http
POST /api/admin/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password123"
}
```

#### Create Challenge
```http
POST /api/admin/challenge
Authorization: Bearer {admin_token}
Content-Type: multipart/form-data

{
  "title": "Beach Scene",
  "description": "Find all characters on the beach",
  "image": [file],
  "imageWidth": 1920,
  "imageHeight": 1080,
  "characters": "[{\"name\":\"Waldo\",\"x\":50,\"y\":30,\"radius\":40}]"
}
```

#### Delete Challenge
```http
DELETE /api/admin/challenge/:id
Authorization: Bearer {admin_token}
```

#### Get Dashboard Stats
```http
GET /api/admin/dashboard
Authorization: Bearer {admin_token}
```

#### Create Admin
```http
POST /api/admin/create
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "email": "newadmin@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

## 🔐 Security

### Rate Limiting

- **General API**: 100 requests per 15 minutes per IP
- **Auth Endpoints**: 5 attempts per 15 minutes per IP
- **Game Actions**: 30 actions per minute per device
- **File Uploads**: 10 uploads per hour per IP

### Authentication

- **Device Tokens**: 7-day expiration, auto-refresh on activity
- **Admin Tokens**: 24-hour expiration, requires re-login
- **JWT Secrets**: Minimum 32 characters required

### Input Validation

- All inputs sanitized and validated
- Email format validation
- Password strength requirements
- SQL injection prevention
- XSS protection

## 🧪 Development

### Running Tests
```bash
# Backend tests (if implemented)
cd backend
npm test

# Frontend tests (if implemented)
cd frontend
npm test
```

### Database Management
```bash
# Open Prisma Studio (Database GUI)
npm run prisma:studio

# Create new migration
npm run prisma:migrate

# Reset database (WARNING: Deletes all data)
npx prisma migrate reset
```

### Logging

Logs are stored in `backend/logs/`:
- `combined.log` - All logs
- `error.log` - Error logs only

View real-time logs:
```bash
tail -f logs/combined.log
```

## 🚀 Production Deployment

### Backend Deployment

1. **Set Environment Variables**
```bash
DATABASE_URL=your_production_db_url
JWT_SECRET=your_production_secret_min_32_chars
JWT_ADMIN_SECRET=your_production_admin_secret_min_32_chars
NODE_ENV=production
FRONTEND_URL=https://yourdomain.com
```

2. **Build and Run**
```bash
npm run prisma:generate
npm run prisma:migrate
npm start
```

3. **Create Super Admin**
```bash
ADMIN_EMAIL=admin@yourdomain.com ADMIN_PASSWORD=securepass npm run prisma:seed
```

### Frontend Deployment

1. **Set Environment Variable**
```bash
VITE_API_URL=https://api.yourdomain.com/api
```

2. **Build**
```bash
npm run build
```

3. **Deploy** `dist/` folder to your hosting provider

### Recommended Hosting

- **Backend**: Heroku, Railway, DigitalOcean, AWS
- **Database**: Heroku Postgres, Supabase, Neon
- **Frontend**: Vercel, Netlify, Cloudflare Pages
- **Images**: Cloudinary, AWS S3

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Check PostgreSQL is running
pg_isready

# Check connection string
psql $DATABASE_URL
```

### Port Already in Use
```bash
# Backend (Port 3000)
lsof -ti:3000 | xargs kill -9

# Frontend (Port 5173)
lsof -ti:5173 | xargs kill -9
```

### Token Expired Errors

- Device tokens auto-refresh on activity
- Admin tokens require re-login after 24 hours
- Clear localStorage and refresh page

### Image Upload Fails

- Check file size (max 10MB)
- Verify file type (JPG, PNG, GIF, WebP)
- Ensure uploads directory exists
- Check disk space

## 📝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

- Armand - [Your GitHub](https://github.com/armand75)

## 🙏 Acknowledgments

- Original "Where's Waldo" by Martin Handford
- Radix UI for accessible components
- Tailwind CSS for styling utilities
- Prisma for database management

## 📧 Support

For support, email isubiza56@gmail.com or open an issue on GitHub.

## 🗺️ Roadmap

- [ ] Add difficulty levels
- [ ] Implement hints system
- [ ] Add social sharing
- [ ] Create mobile app
- [ ] Add multiplayer mode
- [ ] Implement achievements
- [ ] Add challenge categories
- [ ] Support for video challenges
- [ ] Real-time leaderboard updates
- [ ] Player profiles and statistics

---

Made with ❤️ by Armand