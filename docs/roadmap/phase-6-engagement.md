# Phase 6 — Engagement

**Goal:** Likes, bookmarks, view counts, a "popular" sort, and comment replies.
**Estimate:** 4 days
**Depends on:** Phase 4

---

## Likes

### 6.1 — Like toggle endpoint
- **Files:** `post.controller.js`, `post.routes.js`
- **Steps:**
  1. `POST /api/posts/:id/like` (protect)
  2. If the user has already liked the post, `$pull` their ID from `likes`; otherwise `$addToSet`. Both are atomic, so no race conditions.
  3. Return `{ liked: boolean, likeCount: number }`
- **Done when:** calling it twice returns liked → unliked.

### 6.2 — Return like info with posts
- **Files:** `post.controller.js`
- **Steps:**
  1. In list and detail responses, send `likeCount` instead of the whole `likes` array
  2. On the detail page, add `isLiked` for the current user (needs `optionalAuth`)
  3. Tip: use `.lean()`, then map each post to add the computed fields and remove `likes`
- **Done when:** responses include `likeCount` and `isLiked` but not the list of user IDs.

### 6.3 — Like button with optimistic UI
- **Files:** `features/posts/LikeButton.jsx`, `hooks.js`
- **Steps:**
  1. `useToggleLike` mutation with `onMutate`: cancel queries, save the previous data, flip `isLiked` and adjust `likeCount` in the cache
  2. `onError`: roll back to the saved data and show a toast
  3. `onSettled`: invalidate the post query
  4. Logged out: clicking the button sends the user to login
  5. Add the button to `PostDetailPage`; show the count on `PostCard`
- **Done when:** the heart fills instantly. If you stop the server, the click rolls back and shows an error.

## Bookmarks

### 6.4 — Bookmark endpoints
- **Files:** `post.controller.js`, `user.controller.js`
- **Steps:**
  1. `POST /api/posts/:id/bookmark` (protect) → toggle the post in `req.user.bookmarks`
  2. `GET /api/users/me/bookmarks` (protect) → populate the bookmarks (published posts only), paginated
  3. Include `isBookmarked` in the post detail response
  4. When a post is deleted, `User.updateMany({}, { $pull: { bookmarks: postId } })`
- **Done when:** a user can bookmark and list saved posts.

### 6.5 — Bookmark button and page
- **Files:** `features/posts/BookmarkButton.jsx`, `pages/BookmarksPage.jsx`
- **Steps:**
  1. Optimistic toggle button (same pattern as 6.3)
  2. `/bookmarks` page (protected) using `PostList`
  3. Add "Bookmarks" to the Navbar user dropdown
- **Done when:** saved posts appear on the bookmarks page.

## Views and Popularity

### 6.6 — View counter
- **Files:** `post.controller.js`
- **Steps:**
  1. In `getPostBySlug`, `$inc: { views: 1 }`, but don't count the author viewing their own post
  2. Optional: deduplicate per session or IP using a short-lived in-memory `Map` or a cookie
- **Done when:** the view count goes up when another user opens the post.

### 6.7 — Popular sort
- **Files:** `post.controller.js`, `HomePage.jsx`
- **Steps:**
  1. `?sort=popular` → sort by `views: -1`, then `publishedAt: -1`. (For a challenge: sort by a score from an aggregation, e.g. views + likes × 5 + comments × 3.)
  2. Home page "Latest" and "Popular" tabs stored in the URL
  3. A sidebar "Popular posts" widget showing the top 5
- **Done when:** switching tabs changes the order of posts.

### 6.8 — Show stats in the UI
- **Files:** `PostCard.jsx`, `PostDetailPage.jsx`, `DashboardPage.jsx`
- **Steps:**
  1. Show ♥ likes, 💬 comments and 👁 views on cards and the detail page
  2. Add a views column to the dashboard
- **Done when:** the stats appear everywhere it makes sense.

## Comment Replies

### 6.9 — Reply support (backend)
- **Files:** `comment.controller.js`
- **Steps:**
  1. `POST /api/posts/:postId/comments` accepts an optional `parentComment`
  2. Check that the parent exists, belongs to the same post, and is itself a top-level comment (only one level of replies)
  3. `GET` returns top-level comments with a `replies` array (a second query with `parentComment: { $in: ids }`, then group in JavaScript), or add a `/comments/:id/replies` endpoint
  4. When a parent is deleted, delete its replies too (and adjust `commentCount`)
- **Done when:** replies come back nested under their parent.

### 6.10 — Reply UI
- **Files:** `CommentItem.jsx`, `CommentSection.jsx`
- **Steps:**
  1. A "Reply" button that opens an inline `CommentForm` under the comment
  2. Indent replies, with a "View N replies" toggle
- **Done when:** you can reply to a comment and the reply shows nested. Commit `feat: likes, bookmarks, views, replies`.
