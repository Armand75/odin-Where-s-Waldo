// prisma/seed.js
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");
const readline = require("readline");

const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const question = (query) => {
  return new Promise((resolve) => rl.question(query, resolve));
};

async function main() {
  console.log("🔐 Creating Super Admin Account\n");

  // Check if any admin exists
  const adminCount = await prisma.admin.count();

  if (adminCount > 0) {
    console.log("⚠️  Admin account(s) already exist!");
    const overwrite = await question(
      "Do you want to create another admin? (yes/no): "
    );

    if (overwrite.toLowerCase() !== "yes") {
      console.log("❌ Setup cancelled.");
      rl.close();
      return;
    }
  }

  // Get admin details
  const email = await question("Email: ");

  // Validate email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    console.log("❌ Invalid email format");
    rl.close();
    return;
  }

  // Check if email already exists
  const existingAdmin = await prisma.admin.findUnique({
    where: { email },
  });

  if (existingAdmin) {
    console.log("❌ Admin with this email already exists");
    rl.close();
    return;
  }

  const name = await question("Name (optional): ");
  const password = await question("Password (min 8 characters): ");

  if (password.length < 8) {
    console.log("❌ Password must be at least 8 characters");
    rl.close();
    return;
  }

  const confirmPassword = await question("Confirm Password: ");

  if (password !== confirmPassword) {
    console.log("❌ Passwords do not match");
    rl.close();
    return;
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create admin
  const admin = await prisma.admin.create({
    data: {
      email,
      password: hashedPassword,
      name: name || null,
    },
  });

  console.log("\n✅ Super Admin created successfully!");
  console.log(`📧 Email: ${admin.email}`);
  if (admin.name) console.log(`👤 Name: ${admin.name}`);
  console.log(`🆔 ID: ${admin.id}`);
  console.log(`📅 Created: ${admin.createdAt}\n`);

  rl.close();
}

main()
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });