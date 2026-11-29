# 01 — Overview & Features

## Project Summary

A multi-user blogging platform where people can register, write posts using a rich text / Markdown editor, organize them with categories and tags, and interact through comments and likes. Admins can moderate content.

## User Roles

| Role | Permissions |
|------|-------------|
| **Guest** (not logged in) | Read published posts, search, browse by category/tag, view author profiles |
| **User** (logged in) | Everything a guest can do + comment, like, bookmark, edit own profile |
| **Author** | Everything a user can do + create/edit/delete own posts, save drafts |
| **Admin** | Everything + manage all users, posts, comments, categories |

> **Simplification tip:** For a first version you can merge *User* and *Author* — every registered user can write posts. Add the split later if you want to practice role-based access.

## Features

### MVP (Phase 1–4) — build these first

**Authentication**
- Register with name, email, password
- Login / logout
- Persist session (JWT in httpOnly cookie)
- Protected routes on frontend and backend

**Posts**
- Create, read, update, delete (CRUD) posts
- Fields: title, content, cover image, category, tags, status (draft/published)
- Auto-generated URL slug from title (`/posts/my-first-post`)
- List all published posts with pagination
- Single post page
- "My Posts" dashboard showing drafts and published posts

**Categories & Tags**
- Admin-managed categories
- Free-form tags on posts
- Filter posts by category or tag

**Comments**
- Logged-in users can comment on posts
- Comment author or admin can delete comments

**Profile**
- Public author page listing their posts
- Edit own name, bio, avatar

### Stretch Features (Phase 5+) — add once the MVP works

- Likes on posts
- Bookmarks / reading list
- Full-text search (MongoDB text index)
- Nested comment replies
- Image upload to Cloudinary
- Markdown or rich text editor (e.g. React Quill, TipTap, or `react-markdown`)
- Estimated reading time
- View counter
- Admin dashboard (stats, manage users, ban users)
- Password reset via email (Nodemailer)
- Email verification
- Follow authors
- Dark mode
- SEO meta tags (`react-helmet-async`)
- Rate limiting and login attempt throttling

## Non-Functional Requirements

- **Responsive** — usable on mobile and desktop
- **Secure** — hashed passwords, validated input, protected routes
- **Performant** — paginated lists, indexed queries
- **Maintainable** — consistent folder structure, environment configs, linting

## Out of Scope (for now)

- Real-time features (WebSockets, live comments)
- Payments / subscriptions
- Multi-language support
- Server-side rendering
