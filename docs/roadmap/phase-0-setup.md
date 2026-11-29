# Phase 0 — Setup

**Goal:** Both apps start locally, and the frontend can talk to the backend.
**Estimate:** 1 day

---

### 0.1 — Install tools
- **Steps:**
  1. Install Node.js LTS (v20+) and confirm `node -v` and `npm -v`
  2. Install Git and set `user.name` / `user.email`
  3. Install MongoDB Community Server **or** create a free MongoDB Atlas M0 cluster
  4. Install MongoDB Compass, Postman (or the VS Code Thunder Client extension)
  5. VS Code extensions: ESLint, Prettier, MongoDB for VS Code
- **Done when:** Compass connects to your local or Atlas database.

### 0.2 — Initialize the repository
- **Files:** `.gitignore`, `README.md`
- **Steps:**
  1. `git init` in `d:\Blog`
  2. Create `.gitignore` with `node_modules/`, `.env`, `dist/`, `coverage/`, `uploads/`
  3. Create a short root `README.md` (project name + one-line description)
  4. First commit: `chore: initial commit`
- **Done when:** `git status` is clean.

### 0.3 — Scaffold the backend
- **Files:** `server/package.json`, `server/src/server.js`
- **Steps:**
  1. `mkdir server && cd server && npm init -y`
  2. Set `"type": "module"` in `package.json`
  3. Install runtime deps: `express mongoose dotenv cors cookie-parser helmet morgan`
  4. Install dev deps: `nodemon`
  5. Add scripts: `"dev": "nodemon src/server.js"`, `"start": "node src/server.js"`
  6. Create a minimal `src/server.js` that listens on `PORT`
- **Done when:** `npm run dev` prints "Server running on port 5000".

### 0.4 — Scaffold the frontend
- **Files:** `client/`
- **Steps:**
  1. `npm create vite@latest client -- --template react`
  2. `cd client && npm install`
  3. Install `react-router-dom axios`
  4. Delete the Vite boilerplate (logo, counter, `App.css` content)
- **Done when:** `npm run dev` opens a blank page that says "MERN Blog".

### 0.5 — Environment variables
- **Files:** `server/.env`, `server/.env.example`, `client/.env`, `client/.env.example`
- **Steps:**
  1. Add `NODE_ENV`, `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL` to `server/.env`
  2. Generate a JWT secret: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`
  3. Add `VITE_API_URL=/api` to `client/.env`
  4. Copy both files to `.env.example`, replacing real values with placeholders
- **Done when:** `.env` files are ignored by git, and the `.env.example` files are committed.

### 0.6 — Linting and formatting
- **Files:** `.prettierrc`, `.gitattributes`, `server/eslint.config.js`, `client/.oxlintrc.json`, `.vscode/settings.json`
- **Steps:**
  1. Add a root `.prettierrc` (e.g. `{ "singleQuote": true, "semi": true, "printWidth": 100 }`)
  2. Install ESLint in `server/` with `@eslint/js`, `globals` and `eslint-config-prettier`. For `client/`, Vite now sets up **oxlint** (`.oxlintrc.json`), so keep it.
  3. Install Prettier in both apps; add `lint`, `format` and `format:check` scripts
  4. Add `.gitattributes` (`* text=auto eol=lf`) for consistent line endings
  5. Turn on "format on save" in `.vscode/settings.json`
- **Done when:** `npm run lint` and `npm run format:check` pass in both folders.

### 0.7 — Connect frontend to backend
- **Files:** `client/vite.config.js`, `server/src/server.js`, `client/src/App.jsx`
- **Steps:**
  1. Add `GET /api/health` → `{ status: 'ok' }` on the server
  2. Add the Vite proxy: `server.proxy = { '/api': 'http://localhost:5000' }`
  3. In `App.jsx`, fetch `/api/health` with axios and display the result
- **Done when:** the browser shows "API status: ok". Commit `chore: project scaffolding`.
