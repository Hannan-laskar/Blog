# Phase 8 — Quality and Polish

**Goal:** Tests, a consistent user experience, a responsive layout, accessibility, and documentation.
**Estimate:** 4 days
**Depends on:** Phases 4–7 (whichever you completed)
**Reference:** [09-testing-and-deployment.md](../09-testing-and-deployment.md)

---

## Backend Tests

### 8.1 — Test setup
- **Files:** `server/jest.config.js`, `server/tests/setup.js`
- **Steps:**
  1. `npm i -D jest supertest mongodb-memory-server cross-env`
  2. Script: `"test": "cross-env NODE_ENV=test node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand"`
  3. `setup.js` starts the in-memory MongoDB, clears the collections after each test, and stops the database at the end
  4. Point `setupFilesAfterEnv: ['<rootDir>/tests/setup.js']` at it in the Jest config
  5. Set a `JWT_SECRET` for tests
- **Done when:** a dummy test (`expect(1).toBe(1)`) passes.

### 8.2 — Test helpers
- **Files:** `server/tests/helpers.js`
- **Steps:**
  1. `createUser(overrides)`, `loginAgent(user)` (returns a `request.agent(app)` with the cookie set), `createPost(author, overrides)`, `createCategory()`
- **Done when:** the helpers are exported and used in the tests below.

### 8.3 — Unit tests for utilities
- **Files:** `server/tests/unit/postHelpers.test.js`
- **Steps:**
  1. `makeExcerpt`, `calcReadingTime`, and slug generation (including the duplicate suffix)
- **Done when:** the tests pass.

### 8.4 — Auth API tests
- **Files:** `server/tests/auth.test.js`
- **Steps:** cover the auth checklist in doc 09: register success, duplicate, invalid input; login success, wrong password, unknown email; `/me` with and without a cookie; banned user; logout
- **Done when:** all pass.

### 8.5 — Posts API tests
- **Files:** `server/tests/posts.test.js`
- **Steps:** cover pagination, draft visibility, validation, unique slugs, ownership (403), admin delete, comments deleted with their post, an invalid ID returning 404
- **Done when:** all pass.

### 8.6 — Comments and admin API tests
- **Files:** `server/tests/comments.test.js`, `server/tests/admin.test.js`
- **Steps:** `commentCount` increases and decreases correctly; only the owner or an admin can delete; non-admins get 403 on admin routes; an admin can't ban themselves
- **Done when:** all pass. Optionally add `--coverage` and aim for 70%+ coverage of controllers.

## Frontend Tests

### 8.7 — Vitest setup
- **Files:** `client/vite.config.js`, `client/src/test/setup.js`
- **Steps:**
  1. `npm i -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event`
  2. `test: { environment: 'jsdom', setupFiles: './src/test/setup.js', globals: true }`
  3. A `renderWithProviders` helper that wraps components in `MemoryRouter`, `QueryClientProvider` and `AuthContext`
- **Done when:** a dummy test passes.

### 8.8 — Component tests
- **Files:** `*.test.jsx` next to the components
- **Steps:**
  1. `PostCard` renders the title, author and reading time, and links to the right slug
  2. `LoginForm` shows validation errors on an empty submit and calls `login` with the right values
  3. `ProtectedRoute` redirects when logged out and renders its children when logged in
  4. `Pagination` disables Prev on page 1
- **Done when:** all pass.

### 8.9 — End-to-end test (optional)
- **Steps:**
  1. `npm init playwright@latest` in the root folder or `client/`
  2. One "happy path" test: register → create a post → publish → see it on the home page → comment
- **Done when:** the test passes against your local dev servers.

## UX Polish

### 8.10 — Loading, empty and error states
- **Files:** `components/ui/EmptyState.jsx`, `ErrorState.jsx`, `ErrorBoundary.jsx`
- **Steps:**
  1. Go through every page that fetches data and make sure it has a skeleton or spinner, an empty message, and an error state with a "Try again" button
  2. Add a top-level React error boundary showing "Something went wrong"
  3. A proper `NotFoundPage` design
- **Done when:** no page ever shows a blank screen.

### 8.11 — Responsive layout pass
- **Steps:**
  1. Test at 375px, 768px and 1280px in DevTools
  2. Navbar becomes a hamburger menu on mobile
  3. Sidebar stacks under the content on mobile
  4. Dashboard and admin tables scroll horizontally or turn into cards
- **Done when:** every page is usable on a phone, with no horizontal scrolling of the whole page.

### 8.12 — Accessibility pass
- **Steps:**
  1. Every input has a `<label>`; every image has `alt` text
  2. Keyboard-only walkthrough: visible focus outlines, modals trap focus and close on Esc
  3. Icon-only buttons have an `aria-label`
  4. Run Lighthouse in Chrome and fix the accessibility issues it reports
- **Done when:** Lighthouse accessibility score is 90+.

### 8.13 — SEO and page titles
- **Steps:**
  1. `npm i react-helmet-async` (or use React 19's built-in `<title>` support)
  2. A unique title and meta description per page; the post page uses the post's title and excerpt
  3. Open Graph tags (`og:title`, `og:image`) on post pages
- **Done when:** the browser tab title changes per page.

### 8.14 — Dark mode (optional)
- **Steps:**
  1. Tailwind `darkMode: 'class'`
  2. A toggle in the Navbar; save the preference in `localStorage`; default to the system setting
- **Done when:** the whole app looks right in both themes.

## Documentation

### 8.15 — Project README
- **Files:** root `README.md`
- **Steps:**
  1. Features list, tech stack, and screenshots or a GIF
  2. Setup: prerequisites, `.env` setup, `npm install`, `npm run seed`, `npm run dev`
  3. Demo credentials, the API overview (link to doc 05), and a "What I learned" section
- **Done when:** a friend can clone and run the project using only the README. Commit `docs: README and polish`.
