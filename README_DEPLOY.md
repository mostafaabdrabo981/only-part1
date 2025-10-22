Local setup and deploy instructions

1) Create project .env (frontend)
----------------------------------
Create `.env` in project root with:

VITE_API_BASE_URL=https://only-part-production-ad68.up.railway.app/api

2) Install dependencies (run once)
---------------------------------
- Frontend: from project root
  npm install
- Backend: from backend folder
  cd backend
  npm install

3) Run locally
---------------
- Start backend (new terminal):
  cd backend
  npm run dev

- Start frontend (new terminal):
  cd "C:\Users\mostafa\Downloads\New folder\only-part-main"
  npm run dev

4) Build for production
------------------------
From project root:
  npm run build

5) Git push (example)
---------------------
git init
git add .
git commit -m "Initial commit"
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main

6) Deploy to Vercel
-------------------
- Connect your GitHub repo to Vercel and deploy, or use Vercel CLI:
  npm i -g vercel
  vercel --prod

Notes:
- If Railway backend uses CSRF cookies with SameSite=None and Secure, ensure you access the frontend over HTTPS when testing cookie-based auth.
- To disable CSRF temporarily on Railway for testing, set DISABLE_CSRF=true in Railway environment variables (not recommended for production).


