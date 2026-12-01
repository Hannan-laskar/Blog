# MERN Blog

A full-stack, multi-user blogging platform built with MongoDB, Express, React and Node.js — a practice project.

Readers browse posts by category, tag or author and comment on them. Authors write Markdown posts with drafts and publishing. Admins can manage any post or comment.

See [docs/](docs/README.md) for the project plan and [docs/roadmap/](docs/roadmap/README.md) for the step-by-step build roadmap.

## Features

- **Accounts:** register, log in and out (JWT in an httpOnly cookie), edit your profile, change your password
- **Posts:** Markdown editor with live preview, drafts and publishing, cover image, category and up to 5 tags, slugs from titles, reading time and excerpts
- **Browsing:** paginated home feed, category, tag and author pages, a categories menu and sidebar
- **Comments:** add, edit and delete, with "Load more"
- **Dashboard:** your posts with Published / Drafts tabs, edit and delete
- **Roles:** authors manage their own posts and comments; admins can edit or delete any post and delete any comment

## Tech stack

|              |                                                                                       |
| ------------ | ------------------------------------------------------------------------------------- |
| **Frontend** | React 19, Vite, React Router 7, TanStack Query, React Hook Form + Zod, Tailwind CSS 4 |
| **Backend**  | Node.js, Express 5, Mongoose 9, express-validator, JWT, bcrypt                        |
| **Database** | MongoDB                                                                               |

## Getting started

### Prerequisites

- **Node.js 20.19+ or 22.12+** (required by Vite and Mongoose; developed on Node 22)
- **MongoDB** running locally on the default port, or a MongoDB Atlas connection string

### 1. Install

```bash
git clone https://github.com/Hannan-laskar/Blog.git
cd Blog

cd server && npm install
cd ../client && npm install
```

### 2. Configure

Copy the example environment files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Then edit `server/.env`:

| Variable                               | What to set                                                                                                        |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `MONGO_URI`                            | Your MongoDB connection string. The default `mongodb://127.0.0.1:27017/mern-blog` works with a local MongoDB.      |
| `JWT_SECRET`                           | A long random string. Generate one with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| `PORT`, `CLIENT_URL`, `JWT_EXPIRES_IN` | The defaults work for local development.                                                                           |

`client/.env` needs no changes: in development, Vite forwards `/api` requests to the server on port 5000.

### 3. Add sample data (optional)

```bash
cd server
npm run seed
```

> ⚠️ This **deletes all users, posts, comments and categories** in the database from `MONGO_URI`, then creates sample data. It refuses to run when `NODE_ENV=production`.

It creates 30 posts with comments and these accounts:

| Role   | Email                                                               | Password      |
| ------ | ------------------------------------------------------------------- | ------------- |
| Admin  | `admin@example.com`                                                 | `Admin12345`  |
| Author | `author1@example.com`, `author2@example.com`, `author3@example.com` | `Password123` |

To add only the categories, without deleting anything, run `npm run seed:categories` instead.

### 4. Run

In two terminals:

```bash
# Terminal 1: the API on http://localhost:5000
cd server
npm run dev

# Terminal 2: the app on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173.

## Scripts

| Folder   | Command                           | What it does                                      |
| -------- | --------------------------------- | ------------------------------------------------- |
| `server` | `npm run dev`                     | Start the API with auto-restart (nodemon)         |
| `server` | `npm start`                       | Start the API                                     |
| `server` | `npm run seed`                    | Replace the data with sample data (see above)     |
| `server` | `npm run seed:categories`         | Add or update the starter categories              |
| `client` | `npm run dev`                     | Start the app with hot reload                     |
| `client` | `npm run build`                   | Build the app into `client/dist`                  |
| `client` | `npm run preview`                 | Serve the built app locally                       |
| both     | `npm run lint`                    | Lint (ESLint on the server, Oxlint on the client) |
| both     | `npm run format` / `format:check` | Format with Prettier, or check formatting         |

## Project structure

```
client/                 React app (Vite)
  src/api/              API calls (axios)
  src/features/         Feature code: auth, posts, comments, users (hooks, forms, components)
  src/components/       Layout, routing guards and shared UI
  src/pages/            One component per route
server/                 Express API
  src/models/           Mongoose models: User, Post, Category, Comment
  src/controllers/      Route handlers
  src/routes/           Routers, all mounted under /api
  src/middleware/       Auth, validation, rate limiting, errors
  src/validators/       express-validator rules
  scripts/              Seed scripts
docs/                   Project plan, API design and roadmap
```

## API

All endpoints are under `/api`. The full list, with request and response formats, is in [docs/05-api-design.md](docs/05-api-design.md). A Postman collection for the auth endpoints is in [docs/postman/](docs/postman/).
