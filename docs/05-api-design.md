# 05 — API Design

Base URL: `/api`. All request and response bodies are JSON (except image uploads, which use `multipart/form-data`).

**Auth legend:** 🌐 public · 🔒 logged in · ✍️ owner or admin · 👑 admin only

## Auth — `/api/auth`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/register` | 🌐 | Create account, set auth cookie |
| POST | `/login` | 🌐 | Verify credentials, set auth cookie |
| POST | `/logout` | 🔒 | Clear auth cookie |
| GET | `/me` | 🔒 | Return the current user (used on app load) |
| PATCH | `/change-password` | 🔒 | Requires current password |
| POST | `/forgot-password` | 🌐 | (stretch) Email a reset link |
| POST | `/reset-password/:token` | 🌐 | (stretch) Set new password |

## Posts — `/api/posts`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | 🌐 | List published posts (paginated, filterable) |
| GET | `/me` | 🔒 | Current user's posts, including drafts |
| GET | `/:slug` | 🌐 | Single post (drafts visible only to owner/admin) |
| POST | `/` | 🔒 | Create post |
| PATCH | `/:id` | ✍️ | Update post |
| DELETE | `/:id` | ✍️ | Delete post and its comments |
| POST | `/:id/like` | 🔒 | (stretch) Toggle like |
| POST | `/:id/bookmark` | 🔒 | (stretch) Toggle bookmark |

### Query parameters for `GET /api/posts`

| Param | Example | Description |
|-------|---------|-------------|
| `page` | `2` | Page number (default 1) |
| `limit` | `10` | Items per page (default 10, max 50) |
| `category` | `technology` | Category slug |
| `tag` | `javascript` | Tag |
| `author` | `64f...` | Author ID |
| `search` | `react hooks` | Full-text search |
| `sort` | `latest` \| `popular` | Sort order |

## Comments

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/posts/:postId/comments` | 🌐 | List comments for a post (paginated) |
| POST | `/api/posts/:postId/comments` | 🔒 | Add comment |
| PATCH | `/api/comments/:id` | ✍️ | Edit own comment |
| DELETE | `/api/comments/:id` | ✍️ | Delete comment (owner or admin) |

## Categories — `/api/categories`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | 🌐 | List all categories (with post counts if you like) |
| POST | `/` | 👑 | Create |
| PATCH | `/:id` | 👑 | Update |
| DELETE | `/:id` | 👑 | Delete |

## Users — `/api/users`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/:id` | 🌐 | Public profile (name, bio, avatar, post count) |
| PATCH | `/me` | 🔒 | Update own profile (name, bio, avatar) |
| GET | `/me/bookmarks` | 🔒 | (stretch) Bookmarked posts |
| GET | `/` | 👑 | List all users |
| PATCH | `/:id/role` | 👑 | Change role |
| PATCH | `/:id/status` | 👑 | Ban / unban |
| DELETE | `/:id` | 👑 | Delete user |

## Uploads — `/api/uploads`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/image` | 🔒 | Upload an image (field name `image`), returns `{ url }` |

Validate: only `image/jpeg`, `image/png`, `image/webp`; max 2 MB.

## Admin — `/api/admin` (stretch)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/stats` | 👑 | Counts of users, posts, comments; posts per month |

---

## Response Format

Keep responses consistent so the frontend can handle them uniformly.

### Success — single resource

```json
{
  "success": true,
  "data": {
    "_id": "6650...",
    "title": "My First Post",
    "slug": "my-first-post",
    "author": { "_id": "664f...", "name": "Jane" }
  }
}
```

### Success — list with pagination

```json
{
  "success": true,
  "data": [ { "...": "..." } ],
  "pagination": {
    "page": 2,
    "limit": 10,
    "total": 57,
    "totalPages": 6
  }
}
```

### Error

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "title", "message": "Title is required" }
  ]
}
```

## HTTP Status Codes

| Code | When |
|------|------|
| 200 | OK (GET, PATCH) |
| 201 | Created (POST) |
| 204 | No content (DELETE, optional) |
| 400 | Validation error, bad input |
| 401 | Not logged in / invalid token |
| 403 | Logged in but not allowed (not owner, not admin, banned) |
| 404 | Resource not found |
| 409 | Conflict (email already registered) |
| 429 | Too many requests (rate limited) |
| 500 | Unexpected server error |

## Central Error Handler

```js
// middleware/errorHandler.js
export const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Server error';

  if (err.name === 'CastError') { status = 404; message = 'Resource not found'; }
  if (err.code === 11000)       { status = 409; message = `${Object.keys(err.keyValue)[0]} already exists`; }
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  }

  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
```

## Example Request Bodies

**POST `/api/auth/register`**
```json
{ "name": "Jane Doe", "email": "jane@example.com", "password": "secret123" }
```

**POST `/api/posts`**
```json
{
  "title": "Understanding React Hooks",
  "content": "## Intro\nHooks let you...",
  "coverImage": "https://res.cloudinary.com/.../cover.jpg",
  "category": "6650c...",
  "tags": ["react", "javascript"],
  "status": "published"
}
```

**Validation rules (post):**
- `title` — required, 5–150 chars
- `content` — required, min 50 chars
- `category` — valid ObjectId of an existing category
- `tags` — array, max 5 items, each max 30 chars
- `status` — `draft` or `published`

**Mass-assignment protection:** never pass `req.body` straight into `Post.create()`. Pick allowed fields explicitly so users can't set `author`, `likes`, or `views` themselves.
