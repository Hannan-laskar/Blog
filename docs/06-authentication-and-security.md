# 06 — Authentication & Security

## Strategy: JWT in an httpOnly Cookie

| Option | Pros | Cons |
|--------|------|------|
| **JWT in httpOnly cookie** ✅ | JavaScript can't read it, so XSS can't steal it; sent automatically | Needs CORS `credentials` config; consider CSRF |
| JWT in localStorage | Simple | Any XSS can steal the token |

This plan uses **httpOnly cookies**. (A good stretch exercise: short-lived access token + refresh token rotation.)

## Auth Flow

```
REGISTER / LOGIN
Client ──POST /api/auth/login {email, password}──▶ Server
                                                   1. Find user (+password)
                                                   2. bcrypt.compare
                                                   3. jwt.sign({ id }, SECRET)
Client ◀── Set-Cookie: token=...; HttpOnly ─────── 4. Send cookie + user (no password)

AUTHENTICATED REQUEST
Client ──GET /api/posts/me (cookie sent automatically)──▶ protect middleware
                                                          1. Read req.cookies.token
                                                          2. jwt.verify
                                                          3. Load user, check isActive
                                                          4. req.user = user → next()

APP LOAD
React ──GET /api/auth/me──▶ 200 user → logged in | 401 → logged out
```

## Implementation

### Generate token and set cookie

```js
// utils/generateToken.js
import jwt from 'jsonwebtoken';

export const sendTokenCookie = (res, userId) => {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',  // HTTPS only in prod
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};
```

> If the frontend and backend are on **different domains** in production, you need `sameSite: 'none'` and `secure: true`. If you serve both from the same domain, `lax` works and is safer.

### Middleware

```js
// middleware/auth.js
export const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies.token;
  if (!token) throw new ApiError(401, 'Not authenticated');

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) throw new ApiError(401, 'Not authenticated');

  req.user = user;
  next();
});

export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw new ApiError(403, 'Forbidden');
  next();
};
```

### Ownership check (in controller)

```js
const post = await Post.findById(req.params.id);
if (!post) throw new ApiError(404, 'Post not found');

const isOwner = post.author.equals(req.user._id);
if (!isOwner && req.user.role !== 'admin') throw new ApiError(403, 'Forbidden');
```

### Route usage

```js
router.get('/', getPosts);
router.get('/me', protect, getMyPosts);
router.post('/', protect, postValidators, validate, createPost);
router.patch('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);

// admin
router.post('/', protect, authorize('admin'), createCategory);
```

### CORS (backend)

```js
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
```

### Axios (frontend)

```js
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL, withCredentials: true });

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      // clear auth state; optionally redirect to /login
    }
    return Promise.reject(err);
  }
);
```

## Login Security Details

- Return the **same message** for "email not found" and "wrong password" (`Invalid email or password`) so attackers can't discover which emails are registered.
- Rate-limit `/api/auth/login` and `/api/auth/register` (e.g. 10 requests per 15 minutes per IP).
- Hash passwords with bcrypt at cost 10–12.
- Never return the `password` field (`select: false`).

## Security Checklist

### Backend
- [ ] `helmet()` for secure headers
- [ ] `cors` limited to your client origin
- [ ] `express.json({ limit: '1mb' })` to cap body size
- [ ] Validate and sanitize every input (`express-validator` / `zod`)
- [ ] Whitelist fields on create/update (no mass assignment)
- [ ] Protect against NoSQL injection — validation ensures fields are strings, not objects like `{ "$gt": "" }`. Mongoose 6+ `sanitizeFilter` option also helps.
- [ ] Rate limiting on auth routes
- [ ] File uploads: check MIME type and size; never trust the filename
- [ ] Secrets only in `.env`; long random `JWT_SECRET`
- [ ] Don't leak stack traces in production
- [ ] Ownership check on every update/delete

### Frontend
- [ ] If rendering HTML from a rich text editor, sanitize with **DOMPurify** before using `dangerouslySetInnerHTML`
- [ ] If using Markdown, `react-markdown` is safe by default (doesn't render raw HTML)
- [ ] Never store tokens in localStorage (we use cookies)
- [ ] Hide UI the user can't use — but remember the **backend** is the real gatekeeper

## Stretch: Password Reset Flow

1. User submits email to `/forgot-password`
2. Server generates random token (`crypto.randomBytes(32)`), stores a **hashed** version + expiry (15 min) on the user
3. Email a link: `CLIENT_URL/reset-password/<token>` (use Nodemailer + Ethereal/Mailtrap for testing)
4. `/reset-password/:token` hashes the token, finds a matching unexpired user, sets new password, clears token fields
