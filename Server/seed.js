const prisma = require("./db");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const seedUsers = async () => {
  try {
    // Clear existing users to avoid duplicates in this specific step
    await prisma.user.deleteMany({
      where: {
        username: { in: ["admin_super", "citizen_super"] }
      }
    });

    const users = [
      {
        username: "admin_super",
        email: "admin@awaaz.ai",
        password: "AdminSuperPassword123",
        role: "admin"
      },
      {
        username: "citizen_super",
        email: "citizen@awaaz.ai",
        password: "CitizenSuperPassword123",
        role: "citizen"
      }
    ];

    for (const u of users) {
      const hashedPassword = await bcrypt.hash(u.password, 10);
      await prisma.user.create({
        data: {
          ...u,
          password: hashedPassword,
        }
      });
      console.log(`✅ Created Super User: ${u.username} (${u.role})`);
    }

    console.log("Seeding complete. Use these credentials to login.");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding Error:", err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
};

seedUsers();
