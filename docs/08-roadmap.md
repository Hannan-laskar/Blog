# 08 — Development Roadmap

Build in vertical slices: get each feature working end-to-end (DB → API → UI) before moving on. Commit after every checkbox or two.

Time estimates assume ~2 hours/day. Adjust freely — it's practice.

> 📂 **Detailed subtasks:** each phase below is broken into numbered subtasks, each with the files it touches, its steps and a "done when" check, in [roadmap/](roadmap/README.md). This page is the high-level summary.

---

## Phase 0 — Setup (Day 1)

- [ ] Install Node, MongoDB (or create Atlas cluster), Compass, Postman
- [ ] `git init`, create `.gitignore`
- [ ] Scaffold `server/` with Express and `client/` with Vite
- [ ] Configure ESLint + Prettier
- [ ] Create `.env` and `.env.example` files
- [ ] Configure Vite proxy for `/api`

**Done when:** `npm run dev` starts both apps; `GET /api/health` returns `{ status: "ok" }`.

---

## Phase 1 — Backend Foundation (Days 2–3)

- [ ] `config/db.js` — connect with Mongoose, log success/failure
- [ ] `app.js` with `helmet`, `cors`, `express.json`, `cookie-parser`, `morgan`
- [ ] `asyncHandler`, `ApiError`, `notFound`, `errorHandler`
- [ ] Health check route

**Done when:** unknown routes return a JSON 404; thrown errors return JSON with correct status.

---

## Phase 2 — Authentication (Days 4–6)

**Backend**
- [ ] `User` model with password hashing and `comparePassword`
- [ ] `register`, `login`, `logout`, `me` controllers
- [ ] `protect` and `authorize` middleware
- [ ] Validation for register/login
- [ ] Rate limit auth routes
- [ ] Test all endpoints in Postman

**Frontend**
- [ ] Axios instance with `withCredentials`
- [ ] `AuthContext`
- [ ] Layout + Navbar (changes based on login state)
- [ ] Register and Login pages with React Hook Form + validation
- [ ] `ProtectedRoute`

**Done when:** you can register, log in, refresh the page and still be logged in, and log out.

---

## Phase 3 — Posts CRUD (Days 7–11)

**Backend**
- [ ] `Category` model + seed a few categories
- [ ] `Post` model with slug, excerpt, reading time logic
- [ ] `GET /posts` with pagination
- [ ] `GET /posts/:slug`, `GET /posts/me`
- [ ] `POST`, `PATCH`, `DELETE` with ownership checks
- [ ] Field whitelisting + validation
- [ ] `GET /categories`

**Frontend**
- [ ] Set up React Query
- [ ] HomePage with `PostCard`, `PostList`, `Pagination`
- [ ] PostDetailPage with Markdown rendering
- [ ] `PostEditor` (title, category, tags, content, draft/publish)
- [ ] CreatePostPage and EditPostPage
- [ ] DashboardPage (my posts, tabs by status, edit/delete)
- [ ] Delete confirmation

**Done when:** a user can write a draft, publish it, see it on the home page, edit it, and delete it. Other users cannot edit it.

---

## Phase 4 — Comments, Categories, Profiles (Days 12–15)

- [ ] `Comment` model + endpoints, update `commentCount`
- [ ] Comments section on post page (list, add, delete own)
- [ ] Delete a post's comments when the post is deleted
- [ ] Filter posts by category and tag (backend query params + pages)
- [ ] Public author profile page
- [ ] Settings page: update name, bio; change password
- [ ] Seed script with faker data

**🎉 MVP complete.** Take a break, then review your code and refactor.

---

## Phase 5 — Media & Search (Days 16–19)

- [ ] Multer upload middleware with type/size validation
- [ ] Cloudinary integration (or save to `server/uploads` locally first)
- [ ] `ImageUpload` component for cover image and avatar
- [ ] MongoDB text index + `search` query param
- [ ] SearchPage with debounced input, results synced to URL

---

## Phase 6 — Engagement (Days 20–23)

- [ ] Likes (toggle endpoint + optimistic UI)
- [ ] Bookmarks + Bookmarks page
- [ ] View counter (increment on detail fetch)
- [ ] "Popular" sort option
- [ ] Nested comment replies (one level deep is enough)

---

## Phase 7 — Admin (Days 24–27)

- [ ] `AdminRoute`
- [ ] Stats endpoint using aggregation (`$group` by month)
- [ ] Manage users: list, change role, ban/unban
- [ ] Manage posts: list all, delete any
- [ ] Manage categories: CRUD

---

## Phase 8 — Quality & Polish (Days 28–31)

- [ ] Backend tests for auth and posts (see doc 09)
- [ ] A few frontend component tests
- [ ] Loading skeletons, empty states, error states everywhere
- [ ] Responsive layout check on mobile
- [ ] SEO: page titles and meta descriptions
- [ ] Dark mode (optional)
- [ ] Write the root `README.md` with screenshots and setup steps

---

## Phase 9 — Deployment (Days 32–34)

- [ ] MongoDB Atlas production cluster
- [ ] Deploy backend (Render / Railway)
- [ ] Deploy frontend (Vercel / Netlify)
- [ ] Configure env vars, CORS, cookie settings for production
- [ ] Smoke-test the live app

---

## Git Workflow Suggestion

- `main` — always working
- Feature branches: `feature/auth`, `feature/posts-crud`, `feature/comments`
- Conventional commit messages: `feat: add post editor`, `fix: slug collision`, `refactor: extract PostCard`

## Self-Review Questions After Each Phase

1. What happens if the request body is missing a field, or a field has the wrong type?
2. What if a user tries to edit someone else's resource?
3. What if the ID in the URL is invalid or doesn't exist?
4. Does the UI show loading, empty, and error states?
5. Is there duplicated code I could extract?
