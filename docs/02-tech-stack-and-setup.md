# 02 — Tech Stack & Setup

## Core Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Database | **MongoDB** (local or MongoDB Atlas free tier) | Document DB, flexible schemas |
| ODM | **Mongoose** | Schemas, validation, population of references |
| Backend | **Node.js** (LTS) + **Express** | Minimal, widely used web framework |
| Frontend | **React** (via **Vite**) | Fast dev server, modern tooling |
| Routing | **React Router** | Client-side routing |
| HTTP client | **Axios** | Interceptors, cleaner error handling |

## Backend Packages

| Package | Purpose |
|---------|---------|
| `express` | Web server |
| `mongoose` | MongoDB ODM |
| `dotenv` | Load environment variables |
| `cors` | Allow frontend origin to call API |
| `bcryptjs` | Hash passwords |
| `jsonwebtoken` | Create/verify JWTs |
| `cookie-parser` | Read auth cookie |
| `express-validator` or `zod` | Validate request bodies |
| `helmet` | Secure HTTP headers |
| `express-rate-limit` | Rate limiting |
| `morgan` | Request logging (dev) |
| `multer` | Handle file uploads |
| `cloudinary` | Store images (stretch) |
| `slugify` | Generate URL slugs |

**Dev dependencies:** `nodemon`, `jest`, `supertest`, `mongodb-memory-server`, `eslint`, `prettier`

## Frontend Packages

| Package | Purpose |
|---------|---------|
| `react-router-dom` | Routing |
| `axios` | API calls |
| `@tanstack/react-query` | Server state, caching, loading/error states (recommended) |
| `react-hook-form` + `zod` | Forms and validation |
| `tailwindcss` | Styling (or plain CSS / CSS Modules if you prefer) |
| `react-markdown` or `@tiptap/react` | Post editor / rendering |
| `dompurify` | Sanitize HTML if using a rich text editor |
| `react-hot-toast` | Notifications |
| `date-fns` | Date formatting |

**Dev dependencies:** `vitest`, `@testing-library/react`, `eslint`, `prettier`

> **State management:** React Query + React Context (for the logged-in user) is enough. Learn Redux Toolkit only if you specifically want to practice it.

## Tools

- **VS Code** with ESLint, Prettier, and MongoDB extensions
- **MongoDB Compass** — GUI to inspect your database
- **Postman** or **Thunder Client** — test API endpoints
- **Git + GitHub** — version control

## Environment Setup

### 1. Prerequisites

```bash
node -v    # v20+ recommended
npm -v
git --version
```

Install MongoDB locally **or** create a free cluster on MongoDB Atlas and copy the connection string.

### 2. Initialize the Repository

```bash
cd d:/Blog
git init
mkdir server client
```

### 3. Backend

```bash
cd server
npm init -y
npm install express mongoose dotenv cors bcryptjs jsonwebtoken cookie-parser express-validator helmet express-rate-limit morgan multer slugify
npm install -D nodemon jest supertest mongodb-memory-server
```

Add to `server/package.json`:

```json
{
  "type": "module",
  "scripts": {
    "dev": "nodemon src/server.js",
    "start": "node src/server.js",
    "test": "node --experimental-vm-modules node_modules/jest/bin/jest.js"
  }
}
```

### 4. Frontend

```bash
cd ../client
npm create vite@latest . -- --template react
npm install react-router-dom axios @tanstack/react-query react-hook-form zod @hookform/resolvers react-hot-toast date-fns
```

Configure a dev proxy in `client/vite.config.js` so `/api` calls go to the backend (avoids CORS issues during development):

```js
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { '/api': 'http://localhost:5000' },
  },
});
```

## Environment Variables

### `server/.env`

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mern-blog
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Stretch
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### `client/.env`

```env
VITE_API_URL=/api
```

Create `.env.example` files (without real values) and commit those. Add `.env` to `.gitignore`:

```gitignore
node_modules/
.env
dist/
coverage/
```
