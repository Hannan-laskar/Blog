# Phase 9 — Deployment

**Goal:** The app is live on the internet using free hosting.
**Estimate:** 2–3 days
**Depends on:** Phase 4 at minimum (the MVP); ideally Phase 8
**Reference:** [09-testing-and-deployment.md](../09-testing-and-deployment.md)

---

### 9.1 — Choose a deployment approach
- **Options:**
  - **A. Split:** frontend on Vercel, backend on Render. You learn more, but you have to handle cookies across two domains.
  - **B. Single:** Express serves the React build on Render, all on one domain. This is simpler and avoids cookie problems.
- **Done when:** you've written your choice at the top of this file. The steps below cover A; for B, skip 9.6–9.7 and do 9.5b.

### 9.2 — Production readiness in code
- **Files:** `server/src/app.js`, `server/src/utils/generateToken.js`
- **Steps:**
  1. `app.set('trust proxy', 1)` so secure cookies and rate limiting work behind the host's proxy
  2. Cookie options for production: `secure: true`, `sameSite: 'none'` (A) or `'lax'` (B)
  3. Confirm stack traces are hidden when `NODE_ENV=production`
  4. Add `"engines": { "node": ">=20" }` to `server/package.json`
  5. Run `npm run build` in `client/`, then `npm run preview`, and check the build works locally
- **Done when:** the production build runs locally with no errors.

### 9.3 — Production database
- **Steps:**
  1. In Atlas, create a separate database (e.g. `mern-blog-prod`) or a separate cluster
  2. Create a database user with a strong password, used only for this app
  3. Network access: `0.0.0.0/0` (free hosts don't have fixed IP addresses)
  4. Copy the connection string
- **Done when:** you can connect to it from Compass.

### 9.4 — Secrets audit
- **Steps:**
  1. Run `git log -p | grep -i "secret\|password\|mongodb+srv"` and confirm no real secrets were committed
  2. Generate a **new** `JWT_SECRET` for production
  3. If any secret was ever committed, rotate it (change it everywhere it's used)
- **Done when:** the repository is clean.

### 9.5 — Deploy the backend to Render
- **Steps:**
  1. Push the repo to GitHub
  2. In Render, create a New Web Service → pick the repo → root directory `server`
  3. Build command `npm install`, start command `npm start`
  4. Environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL` (fill in after 9.6), and the Cloudinary keys
  5. Health check path: `/api/health`
- **Done when:** `https://<your-api>.onrender.com/api/health` returns ok.

### 9.5b — (Option B only) Serve the React build from Express
- **Steps:**
  1. In `app.js`, in production only, use `express.static(client/dist)` and add a catch-all route that returns `index.html`, placed **after** the API routes
  2. Render build command: `cd client && npm install && npm run build && cd ../server && npm install`
  3. Render root directory: the repo root; start command `node server/src/server.js`
- **Done when:** the full app loads from the single Render URL.

### 9.6 — Deploy the frontend to Vercel
- **Files:** `client/vercel.json`
- **Steps:**
  1. Add `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }` so page refreshes on routes like `/posts/x` don't 404
  2. In Vercel, import the repo → root directory `client` → framework preset Vite
  3. Environment variable: `VITE_API_URL=https://<your-api>.onrender.com/api`
  4. Deploy
- **Done when:** the site loads and shows posts once the database is seeded (9.8).

### 9.7 — Connect the two
- **Steps:**
  1. Set `CLIENT_URL=https://<your-app>.vercel.app` in Render and redeploy
  2. Check in DevTools that API calls have no CORS errors and the cookie is set (Application → Cookies)
  3. If the login doesn't stick, check `sameSite`, `secure`, `credentials: true`, `withCredentials`, and `trust proxy`
- **Done when:** after logging in, refreshing the page keeps you logged in.

### 9.8 — Seed production data
- **Steps:**
  1. Run your `makeAdmin` script against the production `MONGO_URI` (locally, with the variable set temporarily) **or** register through the UI and promote your account in Compass
  2. Create the categories through the admin panel
  3. Write 2–3 real posts. Don't run the faker seed script in production.
- **Done when:** the live site has real content.

### 9.9 — Smoke test
- **Steps:**
  1. Register → log in → create, publish and edit a post → upload an image → comment → like → search → log out
  2. Repeat on a phone
  3. Test the admin panel
  4. Run Lighthouse on the live site
- **Done when:** everything works live.

### 9.10 — CI (optional)
- **Files:** `.github/workflows/test.yml`
- **Steps:**
  1. Add the workflow from doc 09 to run the server and client tests on every push and pull request
  2. Optional: in Render and Vercel, deploy only when CI passes (both can wait for GitHub checks)
- **Done when:** a green check appears on GitHub commits.

### 9.11 — Wrap-up
- **Steps:**
  1. Add the live URL and demo credentials to the README
  2. Tag the release: `git tag v1.0`
  3. Write down what you'd do differently, and pick a next step from "What to Learn Next" in doc 09
- **Done when:** 🚀 shipped.
