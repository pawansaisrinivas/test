/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require('@prisma/client');
(async () => {
  const db = new PrismaClient();
  try {
    console.log('Connected to DB');

    const email = `smoke+${Date.now()}@example.com`;
    const user = await db.user.create({ data: { name: 'Smoke Tester', email, passwordHash: 'x', role: 'ADMIN' } });
    console.log('Created user', user.id);

    const project = await db.project.create({ data: { name: 'Smoke Project', ownerId: user.id, color: 'sky', members: { create: [{ userId: user.id }] } } });
    console.log('Created project', project.id);

    const task = await db.task.create({ data: { title: 'Smoke task', projectId: project.id, creatorId: user.id } });
    console.log('Created task', task.id);

    const readTask = await db.task.findUnique({ where: { id: task.id } });
    console.log('Read task', readTask.title, readTask.status);

    const updated = await db.task.update({ where: { id: task.id }, data: { status: 'IN_PROGRESS' } });
    console.log('Updated task status to', updated.status);

    await db.task.delete({ where: { id: task.id } });
    console.log('Deleted task');

    await db.project.delete({ where: { id: project.id } });
    console.log('Deleted project');

    await db.user.delete({ where: { id: user.id } });
    console.log('Deleted user');

    console.log('Smoke test completed successfully');
  } catch (e) {
    console.error('Smoke test failed', e);
    process.exitCode = 1;
  } finally {
    await new PrismaClient().$disconnect();
  }
})();
