# Phase 3 — Posts CRUD

**Goal:** Users can write, publish, edit and delete their own posts, and everyone can read published posts.
**Estimate:** 5 days
**Depends on:** Phase 2
**Reference:** [04-database-design.md](../04-database-design.md), [05-api-design.md](../05-api-design.md)

---

## Backend

### 3.1 — Category model and read endpoint
- **Files:** `server/src/models/Category.js`, `controllers/category.controller.js`, `routes/category.routes.js`
- **Steps:**
  1. Model: `name` (unique), `slug` (unique), `description`
  2. `pre('validate')` hook sets `slug` with `slugify(name, { lower: true, strict: true })` (`npm i slugify`)
  3. `GET /api/categories` → all categories sorted by name
- **Done when:** the endpoint returns an array (empty for now).

### 3.2 — Quick category seed
- **Files:** `server/scripts/seedCategories.js`
- **Steps:**
  1. Connect to the DB and upsert 5 categories (Technology, Programming, Travel, Food, Lifestyle)
  2. Add `"seed:categories": "node scripts/seedCategories.js"`
- **Done when:** `GET /api/categories` returns 5 items. (The full seed script comes in Phase 4.)

### 3.3 — Post model
- **Files:** `server/src/models/Post.js`
- **Steps:**
  1. Fields as in doc 04: `title`, `slug`, `excerpt`, `content`, `coverImage`, `author`, `category`, `tags`, `status`, `publishedAt`, `readingTime`, `commentCount`, `views`, `likes`
  2. Indexes: `{status, publishedAt}`, `{author, createdAt}`, `{tags}`, `{category}`
- **Done when:** the model compiles without errors.

### 3.4 — Post helper logic
- **Files:** `server/src/utils/postHelpers.js`
- **Steps:**
  1. `generateUniqueSlug(title, excludeId?)`: slugify, and if the slug is taken, append a 4-character random suffix
  2. `makeExcerpt(content)`: strip Markdown symbols, take the first 200 chars, add "…"
  3. `calcReadingTime(content)`: `Math.max(1, Math.ceil(words / 200))`
- **Done when:** a quick manual test (or unit test) of each function gives the expected output.

### 3.5 — Post validators
- **Files:** `server/src/validators/post.validators.js`
- **Steps:**
  1. `createPostRules`: title 5–150 chars, content ≥ 50 chars, category is a valid MongoId, tags is an array of at most 5 items, status is `draft` or `published`
  2. `updatePostRules`: the same rules, but all optional
- **Done when:** exported.

### 3.6 — Create post
- **Files:** `controllers/post.controller.js`, `routes/post.routes.js`
- **Steps:**
  1. `POST /api/posts` (protect, validate)
  2. Take **only** allowed fields from `req.body`
  3. Set `author = req.user._id`, plus the slug, excerpt and readingTime
  4. If the status is `published`, set `publishedAt = new Date()`
  5. Return 201 with the populated post
- **Done when:** Postman can create a draft and a published post.

### 3.7 — List published posts with pagination
- **Files:** `post.controller.js`
- **Steps:**
  1. `GET /api/posts?page=&limit=`
  2. Clamp `limit` to 1–50, default 10; `page` ≥ 1
  3. Filter `{ status: 'published' }`, sort by `publishedAt: -1`
  4. Populate `author` (name, avatar) and `category` (name, slug); exclude `content`
  5. Run `countDocuments` alongside with `Promise.all`; return `pagination { page, limit, total, totalPages }`
- **Done when:** with 15 posts, `?page=2&limit=10` returns 5 posts and `totalPages: 2`.

### 3.8 — Get a single post by slug
- **Files:** `post.controller.js`
- **Steps:**
  1. `GET /api/posts/:slug`
  2. Find by slug and populate `author` (name, avatar, bio) and `category`
  3. If it's a draft, return it only when the requester is the author or an admin. Use an `optionalAuth` middleware that sets `req.user` if a valid cookie exists but never rejects.
  4. Otherwise 404
- **Done when:** a published post is visible logged out; a draft is visible only to its author.

### 3.9 — My posts
- **Files:** `post.controller.js`
- **Steps:**
  1. `GET /api/posts/me?status=` (protect)
  2. Filter by `author: req.user._id`, plus `status` if given; sort by `updatedAt: -1`; paginate
  3. **Register this route before `/:slug`**
- **Done when:** returns only the logged-in user's posts, including drafts.

### 3.10 — Update post
- **Files:** `post.controller.js`
- **Steps:**
  1. `PATCH /api/posts/:id` (protect, validate)
  2. Load the post; 404 if missing; 403 if the user isn't the owner or an admin
  3. Update only allowed fields; regenerate the slug if the title changed; recompute the excerpt and readingTime if the content changed
  4. Set `publishedAt` only the first time a post is published
- **Done when:** the owner can edit; another user gets 403.

### 3.11 — Delete post
- **Files:** `post.controller.js`
- **Steps:**
  1. `DELETE /api/posts/:id` (protect)
  2. Ownership check, then `post.deleteOne()`
  3. Leave a `// TODO: delete comments` comment (done in Phase 4)
- **Done when:** the owner or an admin can delete; others get 403. Commit `feat(posts): CRUD API`.

## Frontend

### 3.12 — React Query setup
- **Files:** `client/src/main.jsx`
- **Steps:**
  1. `npm i @tanstack/react-query` (optionally `@tanstack/react-query-devtools`)
  2. Create a `QueryClient` (`staleTime: 30_000`, `retry: 1`) and wrap the app
- **Done when:** the devtools panel shows up in development.

### 3.13 — Posts and categories API layer and hooks
- **Files:** `client/src/api/posts.api.js`, `api/categories.api.js`, `features/posts/hooks.js`
- **Steps:**
  1. API functions: `getPosts(params)`, `getPost(slug)`, `getMyPosts(params)`, `createPost`, `updatePost(id, data)`, `deletePost(id)`, `getCategories`
  2. Hooks: `usePosts`, `usePost`, `useMyPosts`, `useCreatePost`, `useUpdatePost`, `useDeletePost`, `useCategories`
  3. Mutations invalidate `['posts']` and `['myPosts']` on success
- **Done when:** the hooks are exported.

### 3.14 — PostCard and PostList
- **Files:** `features/posts/PostCard.jsx`, `PostList.jsx`, `PostCardSkeleton.jsx`
- **Steps:**
  1. `PostCard`: cover image (with a placeholder if empty), category badge, title linking to `/posts/:slug`, excerpt, author, date (`date-fns`), reading time
  2. `PostList`: responsive grid; skeletons while loading; an empty state when there are no posts
- **Done when:** they render using hardcoded data.

### 3.15 — Pagination component
- **Files:** `components/ui/Pagination.jsx`
- **Steps:**
  1. Props: `page`, `totalPages`, `onPageChange`
  2. Prev/Next buttons and page numbers with ellipses for many pages
  3. Hide when `totalPages <= 1`
- **Done when:** it works on a scratch page.

### 3.16 — Home page
- **Files:** `pages/HomePage.jsx`
- **Steps:**
  1. Read `page` from `useSearchParams`
  2. `usePosts({ page })` → `PostList` + `Pagination`
  3. Changing the page updates the URL and scrolls to the top
- **Done when:** the home page shows real posts, and going back in the browser returns to the previous page of results.

### 3.17 — Markdown renderer
- **Files:** `components/MarkdownRenderer.jsx`
- **Steps:**
  1. `npm i react-markdown remark-gfm` (and `@tailwindcss/typography` if using Tailwind)
  2. Render with the `prose` class for nice typography
- **Done when:** headings, lists, code blocks and links render correctly.

### 3.18 — Post detail page
- **Files:** `pages/PostDetailPage.jsx`
- **Steps:**
  1. `usePost(slug)` from `useParams`
  2. Show the cover, title, author info, date, reading time, category, content and tags
  3. If the viewer is the owner or an admin, show Edit and Delete buttons
  4. Handle the loading state and a 404 "Post not found" state
- **Done when:** clicking a card opens the full post.

### 3.19 — Tag input
- **Files:** `components/ui/TagInput.jsx`
- **Steps:**
  1. Type a tag and press Enter or comma to add it as a chip; × or Backspace removes it
  2. Lowercase and trim; no duplicates; max 5
  3. Controlled component (`value`, `onChange`), usable with React Hook Form's `Controller`
- **Done when:** it works on its own.

### 3.20 — Post editor form
- **Files:** `features/posts/PostEditor.jsx`
- **Steps:**
  1. Fields: title, cover image URL (switches to file upload in Phase 5), category select (from `useCategories`), tags (`TagInput`), content textarea
  2. Write / Preview tabs, with the preview using `MarkdownRenderer`
  3. Two submit buttons, **Save Draft** and **Publish**, which set `status` before submitting
  4. Props: `initialValues`, `onSubmit`, `isSubmitting`
  5. Zod validation that matches the backend
- **Done when:** the form validates and calls `onSubmit` with clean data.

### 3.21 — Create and edit pages
- **Files:** `pages/CreatePostPage.jsx`, `pages/EditPostPage.jsx`
- **Steps:**
  1. Create: `PostEditor` + `useCreatePost`; on success, show a toast and go to the post (if published) or the dashboard (if a draft)
  2. Edit: load the post by ID or slug, pass `initialValues`, and call `useUpdatePost`
  3. Add both routes inside `ProtectedRoute`
  4. Warn before leaving with unsaved changes (`useBlocker` or `beforeunload`)
- **Done when:** you can create and edit posts from the UI.

### 3.22 — Dashboard page
- **Files:** `pages/DashboardPage.jsx`
- **Steps:**
  1. Tabs for All, Published and Drafts, using `?status=` in the URL
  2. A table or list with title, status badge, last updated, and Edit and Delete actions
  3. A "+ New Post" button
  4. An empty state with a call to action: "You haven't written anything yet"
- **Done when:** the dashboard lists the user's posts correctly.

### 3.23 — Delete confirmation
- **Files:** `components/ui/ConfirmDialog.jsx`
- **Steps:**
  1. A modal with a message plus Cancel and Confirm (danger) buttons
  2. Use it on the dashboard and the post detail page before calling `useDeletePost`
  3. After deleting, show a toast; on the detail page, navigate to the dashboard
- **Done when:** a post can be deleted only after confirming.

### 3.24 — Phase check
- **Steps:**
  1. Log in as user A: create a draft → it doesn't appear on the home page
  2. Publish it → it appears on the home page
  3. Log in as user B: no Edit button, and a direct `PATCH` request returns 403
  4. User A deletes the post → it's gone
- **Done when:** all of the above pass. Commit `feat(posts): frontend CRUD`.
