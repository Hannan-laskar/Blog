# 03 — Project Structure

A monorepo with two independent apps: `server/` (Express API) and `client/` (React SPA).

```
Blog/
├── docs/                  # These planning docs
├── server/
├── client/
├── .gitignore
└── README.md
```

## Backend (`server/`)

Organized by **layer** (routes → controllers → services → models). This is easy to follow for a project this size.

```
server/
├── src/
│   ├── config/
│   │   ├── db.js                # Mongoose connection
│   │   └── cloudinary.js        # (stretch) Cloudinary config
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   ├── Comment.js
│   │   └── Category.js
│   ├── controllers/             # Handle req/res, call services
│   │   ├── auth.controller.js
│   │   ├── post.controller.js
│   │   ├── comment.controller.js
│   │   ├── category.controller.js
│   │   └── user.controller.js
│   ├── services/                # (optional) Business logic, DB queries
│   │   └── post.service.js
│   ├── routes/
│   │   ├── index.js             # Mounts all routers under /api
│   │   ├── auth.routes.js
│   │   ├── post.routes.js
│   │   ├── comment.routes.js
│   │   ├── category.routes.js
│   │   └── user.routes.js
│   ├── middleware/
│   │   ├── auth.js              # protect, authorize(...roles)
│   │   ├── validate.js          # Runs validation rules, returns 400 on error
│   │   ├── upload.js            # Multer config
│   │   ├── errorHandler.js      # Central error handler
│   │   └── notFound.js          # 404 for unknown routes
│   ├── validators/
│   │   ├── auth.validators.js
│   │   └── post.validators.js
│   ├── utils/
│   │   ├── ApiError.js          # Custom error class with statusCode
│   │   ├── asyncHandler.js      # Wraps async controllers to catch errors
│   │   └── generateToken.js
│   ├── app.js                   # Express app (middleware + routes), exported for tests
│   └── server.js                # Connects DB, starts listening
├── tests/
│   ├── auth.test.js
│   └── posts.test.js
├── scripts/
│   └── seed.js                  # Populate DB with sample data
├── .env
├── .env.example
└── package.json
```

### Why split `app.js` and `server.js`?

`app.js` builds and exports the Express app without calling `listen()`. Tests import `app` directly with Supertest, while `server.js` is the real entry point.

### Request Flow

```
Request → route → [auth middleware] → [validation middleware] → controller → model → response
                                                                    ↓ (throws)
                                                             errorHandler → JSON error response
```

### Key Utility Snippets

```js
// utils/asyncHandler.js
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// utils/ApiError.js
export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}
```

## Frontend (`client/`)

Organized by **feature** for domain code, with shared pieces in `components/`.

```
client/
├── public/
├── src/
│   ├── api/
│   │   ├── axios.js             # Axios instance (baseURL, withCredentials)
│   │   ├── auth.api.js
│   │   ├── posts.api.js
│   │   ├── comments.api.js
│   │   └── categories.api.js
│   ├── components/              # Reusable UI
│   │   ├── layout/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   └── Layout.jsx
│   │   ├── ui/
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Spinner.jsx
│   │   │   ├── Pagination.jsx
│   │   │   └── Modal.jsx
│   │   └── routing/
│   │       ├── ProtectedRoute.jsx
│   │       └── AdminRoute.jsx
│   ├── features/
│   │   ├── auth/                # LoginForm, RegisterForm, hooks
│   │   ├── posts/               # PostCard, PostList, PostEditor, hooks
│   │   ├── comments/            # CommentList, CommentForm
│   │   └── profile/
│   ├── pages/                   # One file per route
│   │   ├── HomePage.jsx
│   │   ├── PostDetailPage.jsx
│   │   ├── CreatePostPage.jsx
│   │   ├── EditPostPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   ├── ProfilePage.jsx
│   │   ├── CategoryPage.jsx
│   │   ├── SearchPage.jsx
│   │   ├── admin/
│   │   └── NotFoundPage.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── hooks/
│   │   └── useDebounce.js
│   ├── utils/
│   │   └── formatDate.js
│   ├── App.jsx                  # Routes
│   ├── main.jsx                 # Providers (Router, QueryClient, Auth)
│   └── index.css
├── .env
├── index.html
├── vite.config.js
└── package.json
```

## Naming Conventions

| Item | Convention | Example |
|------|-----------|---------|
| React components | PascalCase `.jsx` | `PostCard.jsx` |
| Hooks | camelCase starting with `use` | `usePosts.js` |
| Backend files | `name.type.js` | `post.controller.js` |
| Mongoose models | PascalCase singular | `Post.js` |
| API routes | kebab-case plural nouns | `/api/posts` |
| DB fields | camelCase | `createdAt`, `coverImage` |
