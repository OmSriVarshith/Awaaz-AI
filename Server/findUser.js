require("dotenv").config();
const prisma = require('./db');

async function main() {
  const users = await prisma.user.findMany();
  require('fs').writeFileSync('users.json', JSON.stringify(users, null, 2));
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
