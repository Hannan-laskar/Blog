# Phase 7 — Admin Panel

**Goal:** Admins can see site stats and manage users, posts, comments and categories.
**Estimate:** 4 days
**Depends on:** Phase 4

---

## Backend

### 7.1 — Admin seed and router
- **Files:** `routes/admin.routes.js`, `routes/index.js`
- **Steps:**
  1. Make sure the seed script (4.13) creates an admin. Alternatively, write a script `scripts/makeAdmin.js <email>` that promotes an existing user.
  2. Create `adminRouter` with `router.use(protect, authorize('admin'))` at the top
  3. Mount it at `/api/admin`
- **Done when:** a non-admin calling any `/api/admin/*` route gets 403.

### 7.2 — Stats endpoint
- **Files:** `controllers/admin.controller.js`
- **Steps:**
  1. `GET /api/admin/stats`
  2. Totals: users, posts (published and draft), comments, categories, using `Promise.all` with `countDocuments`
  3. Posts per month for the last 6 months: an aggregation with `$match` (published, last 6 months), `$group` by `{ $dateToString: { format: '%Y-%m', date: '$publishedAt' } }`, then `$sort`
  4. Top 5 posts by views, and the 5 newest users
- **Done when:** the response contains all the numbers and checks out against Compass.

### 7.3 — User management endpoints
- **Files:** `admin.controller.js`
- **Steps:**
  1. `GET /api/admin/users?search=&role=&page=` → search name/email with a case-insensitive regex (escape the user's input first)
  2. `PATCH /api/admin/users/:id/role` → validate the role against the allowed list
  3. `PATCH /api/admin/users/:id/status` → toggle `isActive`
  4. `DELETE /api/admin/users/:id` → choose a policy (delete their posts and comments, or keep the content and anonymize it) and apply it
  5. Guard: an admin cannot demote, ban or delete **themselves**
- **Done when:** all of these work, and the self-protection guard is in place.

### 7.4 — Post and comment moderation endpoints
- **Files:** `admin.controller.js`
- **Steps:**
  1. `GET /api/admin/posts?status=&search=&page=` → all posts, including other users' drafts
  2. Admins can delete any post through the existing delete endpoint (ownership check already allows admins)
  3. `GET /api/admin/comments?page=` → the newest comments, with their post title and author populated
- **Done when:** the admin can list and remove any content.

### 7.5 — Category management endpoints
- **Files:** `category.controller.js`, `category.routes.js`
- **Steps:**
  1. `POST`, `PATCH /:id`, `DELETE /:id` with `protect, authorize('admin')`
  2. Validation: name 2–30 chars, unique (409 on duplicates)
  3. Delete policy: block with 409 "Category has N posts" **or** set the posts' `category` to null. Pick one and document it.
  4. Optional: `GET /categories?withCounts=true` using an aggregation
- **Done when:** full CRUD works for admins and returns 403 for everyone else.

## Frontend

### 7.6 — AdminRoute and layout
- **Files:** `components/routing/AdminRoute.jsx`, `pages/admin/AdminLayout.jsx`
- **Steps:**
  1. `AdminRoute`: if the user isn't an admin, redirect to `/` (or show a 403 page)
  2. `AdminLayout`: sidebar (Overview, Users, Posts, Comments, Categories) + `<Outlet />`
  3. Nested routes under `/admin`
  4. Show an "Admin" link in the Navbar only for admins
- **Done when:** only admins can reach `/admin`.

### 7.7 — Overview page
- **Files:** `pages/admin/AdminOverview.jsx`
- **Steps:**
  1. Stat cards for each total
  2. A "Posts per month" bar chart (`npm i recharts`)
  3. Top posts and newest users lists
- **Done when:** the dashboard shows live stats.

### 7.8 — Users page
- **Files:** `pages/admin/AdminUsers.jsx`
- **Steps:**
  1. A table: avatar, name, email, role (a dropdown that saves on change), status badge, joined date, actions (Ban/Unban, Delete)
  2. A debounced search box and a role filter
  3. Pagination
  4. Confirm before banning or deleting
- **Done when:** changes take effect, and a banned user can no longer log in.

### 7.9 — Posts and comments pages
- **Files:** `pages/admin/AdminPosts.jsx`, `pages/admin/AdminComments.jsx`
- **Steps:**
  1. Posts table: title (links to the post), author, status, views, date, Delete
  2. Comments list: content excerpt, author, which post, date, Delete
  3. Filters and pagination
- **Done when:** the admin can moderate content from the UI.

### 7.10 — Categories page
- **Files:** `pages/admin/AdminCategories.jsx`
- **Steps:**
  1. A list with post counts
  2. Add and edit in a modal form; Delete with a confirmation
  3. Show the 409 error message clearly when deleting a category that's in use
  4. Invalidate `['categories']` so the Navbar dropdown updates
- **Done when:** category changes show up across the site. Commit `feat: admin panel`.
