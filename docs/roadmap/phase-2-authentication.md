# Phase 2 — Authentication

**Goal:** Users can register, log in, stay logged in across page refreshes, and log out.
**Estimate:** 3 days
**Depends on:** Phase 1
**Reference:** [06-authentication-and-security.md](../06-authentication-and-security.md)

---

## Backend

### 2.1 — User model
- **Files:** `server/src/models/User.js`
- **Steps:**
  1. Fields: `name`, `email` (unique, lowercase), `password` (`select: false`), `role`, `avatar`, `bio`, `isActive`
  2. `timestamps: true`
  3. `pre('save')` hook hashes the password with bcrypt (`npm i bcryptjs`), only when the password changed
  4. `comparePassword(candidate)` instance method
  5. `toJSON` transform that deletes `password` and `__v`
- **Done when:** creating a user in a scratch script stores a hashed password.

### 2.2 — Token helper
- **Files:** `server/src/utils/generateToken.js`
- **Steps:**
  1. `npm i jsonwebtoken`
  2. `sendTokenCookie(res, userId)` signs `{ id }` and sets an httpOnly `token` cookie (`secure` / `sameSite` depend on `NODE_ENV`)
- **Done when:** the function is exported.

### 2.3 — Validation middleware
- **Files:** `server/src/middleware/validate.js`, `server/src/validators/auth.validators.js`
- **Steps:**
  1. `npm i express-validator`
  2. `validate` runs `validationResult(req)` and, if there are errors, returns 400 with `errors: [{ field, message }]`
  3. `registerRules`: name 2–50 chars, valid email, password ≥ 8 chars
  4. `loginRules`: email and password required
- **Done when:** both rule sets are exported.

### 2.4 — Register endpoint
- **Files:** `server/src/controllers/auth.controller.js`, `server/src/routes/auth.routes.js`
- **Steps:**
  1. `POST /api/auth/register` → check email isn't taken (409), create the user with **only** `name`, `email`, `password`
  2. Call `sendTokenCookie`, respond 201 with the user
  3. Mount `authRoutes` at `/auth` in `routes/index.js`
- **Done when:** Postman registration returns 201 and a `Set-Cookie` header; a duplicate email returns 409.

### 2.5 — Login endpoint
- **Files:** `auth.controller.js`, `auth.routes.js`
- **Steps:**
  1. `POST /api/auth/login` → `User.findOne({ email }).select('+password')`
  2. If the user is missing or `comparePassword` fails → 401 "Invalid email or password"
  3. If `!isActive` → 403 "Account disabled"
  4. Set the cookie and return the user
- **Done when:** the right password logs in; the wrong password and an unknown email give the same 401 message.

### 2.6 — Auth middleware
- **Files:** `server/src/middleware/auth.js`
- **Steps:**
  1. `protect`: read `req.cookies.token`, `jwt.verify`, load the user, check `isActive`, set `req.user`
  2. `authorize(...roles)`: 403 if `req.user.role` isn't in `roles`
- **Done when:** exported and used in 2.7.

### 2.7 — `me` and logout endpoints
- **Files:** `auth.controller.js`, `auth.routes.js`
- **Steps:**
  1. `GET /api/auth/me` (protect) → return `req.user`
  2. `POST /api/auth/logout` → `res.clearCookie('token', sameOptions)` and return 200
- **Done when:** in Postman, `/me` works after login and returns 401 after logout.

### 2.8 — Rate limiting
- **Files:** `server/src/middleware/rateLimiter.js`
- **Steps:**
  1. `npm i express-rate-limit`
  2. `authLimiter`: 10 requests per 15 minutes
  3. Apply it to the register and login routes
- **Done when:** the 11th rapid login attempt returns 429.

### 2.9 — Postman collection
- **Steps:**
  1. Create a "MERN Blog" collection with a `{{baseUrl}}` variable
  2. Save the register, login, me and logout requests
  3. Export it to `docs/postman/` (optional)
- **Done when:** the full flow runs from the collection. Commit `feat(auth): backend authentication`.

## Frontend

### 2.10 — Axios instance
- **Files:** `client/src/api/axios.js`, `client/src/api/auth.api.js`
- **Steps:**
  1. `axios.create({ baseURL: import.meta.env.VITE_API_URL, withCredentials: true })`
  2. `auth.api.js`: `register`, `login`, `logout`, `getMe` functions that return `res.data.data`
- **Done when:** the functions are exported.

### 2.11 — Styling setup
- **Files:** `client/src/index.css`, Tailwind config
- **Steps:**
  1. Install Tailwind CSS following the Vite guide (or decide to use plain CSS / CSS Modules)
  2. Set base fonts, colors and container width
- **Done when:** a test utility class (e.g. `text-red-500`) renders.

### 2.12 — Base UI components
- **Files:** `client/src/components/ui/Button.jsx`, `Input.jsx`, `Spinner.jsx`
- **Steps:**
  1. `Button`: variants (primary/secondary/danger), a `loading` prop that disables the button and shows a spinner
  2. `Input`: label, error message, forwards its ref (needed by React Hook Form)
  3. `Spinner`
- **Done when:** all three render on a scratch page.

### 2.13 — Layout and routing shell
- **Files:** `client/src/components/layout/Layout.jsx`, `Navbar.jsx`, `Footer.jsx`, `client/src/App.jsx`, `client/src/main.jsx`
- **Steps:**
  1. Wrap the app in `BrowserRouter` in `main.jsx`
  2. `Layout` = Navbar + `<Outlet />` + Footer
  3. Placeholder pages: Home, Login, Register, NotFound
- **Done when:** you can click between the placeholder pages using the Navbar.

### 2.14 — AuthContext
- **Files:** `client/src/context/AuthContext.jsx`
- **Steps:**
  1. State: `user`, `loading`
  2. On mount, call `getMe()`; set `user` or `null`, then `loading = false`
  3. Expose `login`, `register`, `logout`
  4. `useAuth()` hook
  5. Wrap the app in `AuthProvider` in `main.jsx`
- **Done when:** `useAuth()` works anywhere in the tree.

### 2.15 — Register page
- **Files:** `client/src/pages/RegisterPage.jsx`, `client/src/features/auth/RegisterForm.jsx`
- **Steps:**
  1. `npm i react-hook-form zod @hookform/resolvers react-hot-toast`
  2. Zod schema matching the backend rules, plus a "confirm password" field
  3. On submit, call `register`; on success, show a toast and navigate to `/`
  4. Show server errors (e.g. 409) as a toast or a field error
  5. Add `<Toaster />` in `main.jsx`
- **Done when:** registering from the UI logs you in and redirects.

### 2.16 — Login page
- **Files:** `client/src/pages/LoginPage.jsx`, `client/src/features/auth/LoginForm.jsx`
- **Steps:**
  1. Same pattern as the register page
  2. After login, go back to `location.state?.from` or `/`
- **Done when:** logging in from the UI works.

### 2.17 — Navbar auth state
- **Files:** `Navbar.jsx`
- **Steps:**
  1. Logged out: Login and Register links
  2. Logged in: the user's name or avatar with a dropdown (Dashboard, Settings, Logout)
  3. Logout calls `logout()`, shows a toast, navigates to `/`
- **Done when:** the Navbar updates immediately on login and logout.

### 2.18 — Route guards
- **Files:** `client/src/components/routing/ProtectedRoute.jsx`, `GuestRoute.jsx`
- **Steps:**
  1. `ProtectedRoute`: while `loading`, show a spinner; if there's no user, `<Navigate to="/login" state={{ from: location }} replace />`; otherwise `<Outlet />`
  2. `GuestRoute`: redirect logged-in users away from `/login` and `/register`
  3. Add a placeholder `/dashboard` behind `ProtectedRoute`
- **Done when:** after a page refresh you stay logged in, and visiting `/dashboard` while logged out sends you to login and then back. Commit `feat(auth): frontend authentication`.
