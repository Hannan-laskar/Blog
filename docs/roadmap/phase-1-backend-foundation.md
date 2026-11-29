# Phase 1 — Backend Foundation

**Goal:** A clean Express setup with a database connection and consistent error handling.
**Estimate:** 2 days
**Depends on:** Phase 0

---

### 1.1 — Database connection
- **Files:** `server/src/config/db.js`
- **Steps:**
  1. Export `connectDB()`, which calls `mongoose.connect(process.env.MONGO_URI)`
  2. Log the host on success; on failure, log the error and `process.exit(1)`
  3. Listen for the `disconnected` event and log it
- **Done when:** the server logs "MongoDB connected: …" on start, and exits with a clear message if Mongo isn't running.

### 1.2 — Split `app.js` and `server.js`
- **Files:** `server/src/app.js`, `server/src/server.js`
- **Steps:**
  1. `app.js` creates the Express app, adds middleware and routes, and does `export default app`
  2. `server.js` loads `dotenv`, awaits `connectDB()`, then calls `app.listen(PORT)`
- **Done when:** the server still runs, and `app` can be imported without starting a listener (needed for tests).

### 1.3 — Core middleware
- **Files:** `server/src/app.js`
- **Steps:**
  1. `helmet()`
  2. `cors({ origin: process.env.CLIENT_URL, credentials: true })`
  3. `express.json({ limit: '1mb' })` and `express.urlencoded({ extended: true })`
  4. `cookieParser()`
  5. `morgan('dev')` only when `NODE_ENV === 'development'`
- **Done when:** requests are logged in the terminal, and the response headers include helmet's security headers.

### 1.4 — Error utilities
- **Files:** `server/src/utils/ApiError.js`, `server/src/utils/asyncHandler.js`
- **Steps:**
  1. `ApiError extends Error` with a `statusCode`
  2. `asyncHandler(fn)` wraps async handlers and forwards rejections to `next`
- **Done when:** both are exported and ready to use.

### 1.5 — 404 and error-handling middleware
- **Files:** `server/src/middleware/notFound.js`, `server/src/middleware/errorHandler.js`
- **Steps:**
  1. `notFound` → `next(new ApiError(404, \`Not found - ${req.originalUrl}\`))`
  2. `errorHandler` maps `CastError` → 404, duplicate key `11000` → 409, `ValidationError` → 400, `JsonWebTokenError` / `TokenExpiredError` → 401
  3. Include `stack` in the response only in development
  4. Register both **after** all routes in `app.js`
- **Done when:** `GET /api/nope` returns `{ success: false, message: "Not found - /api/nope" }` with status 404.

### 1.6 — Route index
- **Files:** `server/src/routes/index.js`
- **Steps:**
  1. Create a router, move `/health` into it
  2. Mount it in `app.js` with `app.use('/api', routes)`
  3. Leave comments as placeholders for the `auth`, `posts`, `comments`, `categories` and `users` routers
- **Done when:** `/api/health` still works through the new router.

### 1.7 — Verify error handling
- **Steps:**
  1. Add a temporary route that throws `new ApiError(418, 'Teapot')` inside `asyncHandler`
  2. Call it from Postman and confirm status 418 and a JSON body
  3. Remove the temporary route
- **Done when:** confirmed. Commit `feat: backend foundation with error handling`.
