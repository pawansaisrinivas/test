Team Task Manager — Deployment & Repo info

Live Application URL: <PLACEHOLDER - deploy and paste URL here>
Git repository URL: <PLACEHOLDER - create repo and paste URL here>

Quick project summary:
- Full-stack Next.js (App Router) app with Prisma (SQLite by default).
- Features: Signup/login, projects, members, tasks, role-based access (ADMIN/MEMBER), dashboard, REST APIs.

Run locally
1. Install dependencies
   npm install

2. Generate Prisma client and push schema
   npx prisma generate
   npx prisma db push

3. Run development server
   npm run dev

4. Build for production
   npm run build
   npm run start

Create & push a GitHub repo (quick)
1. Initialize git, commit, and create remote (replace <your-repo> and <user>)
   git init
   git add -A
   git commit -m "Initial: Team Task Manager"
   # Option A: create remote via GitHub CLI (recommended)
   gh repo create <user>/<your-repo> --public --source=. --remote=origin --push
   # Option B: create repo on GitHub web, then run:
   git remote add origin https://github.com/<user>/<your-repo>.git
   git push -u origin main

Railway deployment (recommended: use PostgreSQL for production)

Option 1 — Quick deploy with Railway and SQLite (not recommended for production):
1. Install Railway CLI and login: https://railway.app/docs/cli
   railway login
2. From the project root run:
   railway init
   railway up
3. In Railway settings choose a persistent storage if you want the SQLite file to persist across restarts.

Option 2 — Recommended: Use PostgreSQL on Railway
1. Create a Railway project and add a PostgreSQL plugin from the Railway dashboard.
2. Copy the provided `DATABASE_URL` and set it in Railway environment variables for the service.
3. Update `prisma/schema.prisma` datasource block (example):
   datasource db {
     provider = "postgresql"
     url = env("DATABASE_URL")
   }
4. Run locally before deploying:
   npx prisma generate
   npx prisma db push
5. Push your code to GitHub and connect the repo to Railway (or use `railway up` from your machine).
6. Set Railway build command: `npm run build` and start command: `npm run start`.

Environment variables to set on Railway (if using PostgreSQL):
- DATABASE_URL (postgres connection string)
- NODE_ENV=production

Notes & checklist before submission
- Replace the two placeholders above with the actual live URL and Git repo link once deployed.
- Prefer PostgreSQL for production; SQLite may be fine for assignment/demo if persistent storage is configured.
- If you want, I can run the Railway CLI steps from here when you provide access or a Railway API key.

Default admin credentials (for local testing)
- Email: admin@gmail.com
- Password: admin@123

Admin access is predefined and kept separate from normal users.
Signup now creates member accounts only, so no user can self-assign admin authority.

To create the predefined admin account in your local database run:
   npm run seed


Commands I can run for you (if you grant access / provide tokens):
- Create GitHub repo with `gh repo create` (requires GitHub CLI logged in) and push.
- Deploy with `railway up` (requires Railway CLI logged in).

If you want me to perform the push + deploy, say "Do it" and provide either:
- GitHub: `gh auth login` session on this machine OR a personal access token; or
- Railway: `railway login` session on this machine OR a Railway API key.

End of file
