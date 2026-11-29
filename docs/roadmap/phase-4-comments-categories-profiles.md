# Phase 4 — Comments, Categories and Profiles

**Goal:** Readers can comment, browse by category or tag, and view author profiles. **The first complete version (MVP) is done after this phase.**
**Estimate:** 4 days
**Depends on:** Phase 3

---

## Comments

### 4.1 — Comment model
- **Files:** `server/src/models/Comment.js`
- **Steps:**
  1. Fields: `content` (max 1000), `post`, `author`, `parentComment` (default null; used in Phase 6)
  2. Index `{ post: 1, createdAt: -1 }`
- **Done when:** the model compiles.

### 4.2 — Comment endpoints
- **Files:** `controllers/comment.controller.js`, `routes/comment.routes.js`, `post.routes.js`
- **Steps:**
  1. `GET /api/posts/:postId/comments` → paginated, newest first, author populated (use nested routers with `Router({ mergeParams: true })`)
  2. `POST /api/posts/:postId/comments` (protect) → check the post exists and is published; create the comment; `$inc: { commentCount: 1 }` on the post
  3. `PATCH /api/comments/:id` (protect, owner only)
  4. `DELETE /api/comments/:id` (protect, owner or admin) → `$inc: { commentCount: -1 }`
  5. Validation: content 1–1000 chars
- **Done when:** all four endpoints work in Postman, and `commentCount` stays accurate.

### 4.3 — Delete comments with their post
- **Files:** `post.controller.js`
- **Steps:**
  1. In `deletePost`, call `Comment.deleteMany({ post: post._id })` and remove the `TODO`
- **Done when:** deleting a post removes its comments (check in Compass).

### 4.4 — Comments API layer and hooks (frontend)
- **Files:** `client/src/api/comments.api.js`, `features/comments/hooks.js`
- **Steps:**
  1. `getComments(postId, page)`, `addComment`, `updateComment`, `deleteComment`
  2. `useComments` (or `useInfiniteQuery` for a "Load more" button), `useAddComment`, `useDeleteComment`
  3. Invalidate both the comments query and the post query (because of `commentCount`)
- **Done when:** exported.

### 4.5 — Comments UI
- **Files:** `features/comments/CommentSection.jsx`, `CommentForm.jsx`, `CommentItem.jsx`
- **Steps:**
  1. `CommentForm`: a textarea and submit button; if logged out, show "Log in to comment" with a link
  2. `CommentItem`: avatar, name, relative time ("3 hours ago"), content, Edit and Delete for the owner or an admin
  3. Inline edit mode in `CommentItem`
  4. `CommentSection`: heading with the count, the form, the list, and "Load more"
  5. Add it to `PostDetailPage`
- **Done when:** adding, editing and deleting comments works and the count updates.

## Categories and Tags

### 4.6 — Filter by category and tag (backend)
- **Files:** `post.controller.js`
- **Steps:**
  1. `GET /api/posts?category=<slug>`: look up the category by slug, then filter by its `_id` (404 if the slug is unknown)
  2. `?tag=<tag>` → `{ tags: tag }`
  3. `?author=<id>` → `{ author: id }`
  4. Build the filter object step by step so the parameters can be combined
- **Done when:** each filter works alone and combined with the others.

### 4.7 — Category and tag pages
- **Files:** `pages/CategoryPage.jsx`, `pages/TagPage.jsx`
- **Steps:**
  1. Read the slug or tag from the URL, then call `usePosts({ category, page })` or `usePosts({ tag, page })`
  2. Header: the category name and description, or `#tag`
  3. Reuse `PostList` and `Pagination`
- **Done when:** `/category/technology` and `/tag/react` show the right posts.

### 4.8 — Navigation links
- **Files:** `Navbar.jsx`, `PostCard.jsx`, `PostDetailPage.jsx`, `components/layout/Sidebar.jsx`
- **Steps:**
  1. Navbar "Categories" dropdown filled from `useCategories`
  2. Category badges and tag chips become links
  3. Home page sidebar with a category list (and later, popular tags)
- **Done when:** you can browse the whole site without typing URLs.

## Profiles

### 4.9 — Public profile endpoint
- **Files:** `controllers/user.controller.js`, `routes/user.routes.js`
- **Steps:**
  1. `GET /api/users/:id` → name, avatar, bio, createdAt, and the count of published posts
  2. 404 if the user doesn't exist or isn't active
- **Done when:** it returns public fields only (no email).

### 4.10 — Update profile and change password endpoints
- **Files:** `user.controller.js`, `auth.controller.js`
- **Steps:**
  1. `PATCH /api/users/me` (protect) → only `name`, `bio`, `avatar`; validate the lengths
  2. `PATCH /api/auth/change-password` (protect) → check `currentPassword`, set `newPassword` (≥ 8 chars), `save()` so the hash hook runs
- **Done when:** both work; a wrong current password returns 401.

### 4.11 — Profile page
- **Files:** `pages/ProfilePage.jsx`
- **Steps:**
  1. Profile header: avatar, name, bio, "Joined Jan 2026", post count
  2. Their published posts using `usePosts({ author: id, page })`
  3. Make author names on cards and posts link to `/authors/:id`
- **Done when:** clicking an author shows their profile.

### 4.12 — Settings page
- **Files:** `pages/SettingsPage.jsx`
- **Steps:**
  1. "Profile" form: name, bio, avatar URL; on save, update `AuthContext.user` with `setUser`
  2. "Change password" form: current password, new password, confirm
  3. Route inside `ProtectedRoute`
- **Done when:** a name change shows up in the Navbar immediately.

## Wrap-up

### 4.13 — Full seed script
- **Files:** `server/scripts/seed.js`
- **Steps:**
  1. `npm i -D @faker-js/faker`
  2. Clear the collections, then create 1 admin (known credentials), 3 authors, 5 categories, 30 posts (about 70% published, random tags and dates spread over the past 6 months), and 0–6 comments per post
  3. Keep `commentCount` correct
  4. Script: `"seed": "node scripts/seed.js"`, plus a guard that refuses to run when `NODE_ENV=production`
- **Done when:** `npm run seed` fills the app with realistic data.

### 4.14 — MVP review
- **Steps:**
  1. Walk through every page logged out, as an author, and as an admin
  2. Answer the self-review questions in [08-roadmap.md](../08-roadmap.md)
  3. Refactor duplicated code (e.g. the ownership check becomes a `checkOwnership(doc, user)` helper)
  4. Update the root README with setup steps
- **Done when:** you're happy with it. Tag the release `git tag v1.0-mvp`. 🎉
