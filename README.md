# Team Task Manager

Full-stack team project manager built with Next.js, Prisma, SQLite, and role-based access control.

## Features

- Signup/login with secure HTTP-only sessions
- Admin/member access control
- Project, member, and task management
- Status, overdue, and progress dashboards
- REST APIs under `/api`

## Setup

```bash
npm install
npm run dev
```

The app uses Prisma with a local SQLite database file. The first account you create becomes the admin.

## Checks

```bash
npm run lint
npm run build
npm test
```

## Deployment on Railway

1. Create a Railway service from this repository.
2. Use the default build command: `npm run build`.
3. Use the default start command: `npm run start`.
4. Keep the generated SQLite file on persistent storage if you want data to survive restarts.

If you later swap to PostgreSQL, update the Prisma schema and the deployment environment accordingly.
