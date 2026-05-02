/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

(async () => {
  const db = new PrismaClient();
  try {
    const email = 'admin@gmail.com';
    const existing = await db.user.findUnique({ where: { email } });

    if (existing) {
      console.log('Admin user already exists:', existing.email);
      return process.exit(0);
    }

    const password = 'admin@123';
    const passwordHash = await bcrypt.hash(password, 12);

    const user = await db.user.create({
      data: {
        name: 'Admin',
        email,
        passwordHash,
        role: 'ADMIN',
      },
    });

    console.log('Created admin user:', user.email);
    process.exit(0);
  } catch (e) {
    console.error('Failed to create admin user', e);
    process.exit(1);
  } finally {
    try {
      await new PrismaClient().$disconnect();
    } catch {}
  }
})();
