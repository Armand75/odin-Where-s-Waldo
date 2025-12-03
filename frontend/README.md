# Setup Instructions

## First Time Setup

### 1. Database Setup
```bash
# Create PostgreSQL database
createdb wheres_waldo

# Configure environment
cp .env.example .env
# Edit .env with your database credentials
```

### 2. Run Migrations
```bash
npm run prisma:migrate
```

### 3. Create Super Admin
```bash
npm run admin:create
```

This will prompt you for:
- Email address
- Name (optional)
- Password (minimum 8 characters)
- Password confirmation

The super admin can then login and create additional admin accounts through the web interface.

### 4. Start Server
```bash
npm run dev
```

## Creating Additional Admins

Once logged in as an admin, you can create additional admin accounts through:
1. Admin Panel → Admins tab
2. Click "New Admin"
3. Fill in email, name, and password

## Alternative: Create Admin via CLI

You can also create additional admins via command line:
```bash
npm run admin:create
```

This is useful for:
- Creating the first admin during deployment
- Emergency admin account creation
- Automated admin provisioning in CI/CD