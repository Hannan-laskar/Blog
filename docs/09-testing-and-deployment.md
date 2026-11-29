# 09 — Testing & Deployment

## Testing Strategy

| Level | Tool | What to test |
|-------|------|-------------|
| API integration | **Jest + Supertest + mongodb-memory-server** | Endpoints end-to-end against an in-memory DB |
| Unit (backend) | Jest | Utilities: slug generation, reading time, error handler |
| Component (frontend) | **Vitest + React Testing Library** | Forms, PostCard, ProtectedRoute behavior |
| End-to-end (optional) | **Playwright** or Cypress | Register → create post → see it on home page |
| Manual | Postman collection | Every endpoint, saved for reuse |

Focus most effort on **API integration tests** — they catch the most bugs for the least effort.

### Backend test setup

```js
// tests/setup.js
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongo;
beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
afterEach(async () => {
  for (const c of Object.values(mongoose.connection.collections)) await c.deleteMany({});
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});
```

### Example test

```js
import request from 'supertest';
import app from '../src/app.js';

describe('POST /api/auth/register', () => {
  it('creates a user and sets a cookie', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jane', email: 'jane@test.com', password: 'secret123' });

    expect(res.status).toBe(201);
    expect(res.body.data.email).toBe('jane@test.com');
    expect(res.body.data.password).toBeUndefined();
    expect(res.headers['set-cookie']).toBeDefined();
  });

  it('rejects duplicate email with 409', async () => { /* ... */ });
});
```

Use `request.agent(app)` to keep cookies between requests when testing protected routes.

### Test cases checklist

**Auth**
- [ ] Register success / duplicate email / invalid input
- [ ] Login success / wrong password / unknown email (same error)
- [ ] `/me` with and without cookie
- [ ] Banned user cannot access protected routes

**Posts**
- [ ] List returns only published posts, paginated correctly
- [ ] Draft not visible to other users
- [ ] Create requires auth; validation errors return 400
- [ ] Slug generated and unique on duplicate titles
- [ ] Non-owner gets 403 on update/delete; admin can delete
- [ ] Deleting a post deletes its comments
- [ ] Invalid ObjectId returns 404, not 500

**Comments**
- [ ] Add comment increments `commentCount`
- [ ] Only owner/admin can delete

---

## Deployment

### Recommended free-tier setup

| Part | Service |
|------|---------|
| Database | **MongoDB Atlas** (M0 free cluster) |
| Backend | **Render** or **Railway** (Node web service) |
| Frontend | **Vercel** or **Netlify** |
| Images | **Cloudinary** free tier |

> Free backend hosts often sleep after inactivity, so the first request may take 30+ seconds. That's normal.

### Alternative: single deployment

Serve the React build from Express so both live on one domain — this avoids cross-site cookie issues entirely:

```js
// app.js (production only)
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../client/dist')));
  app.get('*', (req, res) =>
    res.sendFile(path.join(__dirname, '../../client/dist/index.html'))
  );
}
```

### Steps (separate frontend & backend)

**1. MongoDB Atlas**
- Create cluster → database user → allow network access (`0.0.0.0/0` for simplicity, or the host's IPs)
- Copy the connection string into `MONGO_URI`

**2. Backend on Render**
- New Web Service → connect GitHub repo → root directory `server`
- Build: `npm install` · Start: `npm start`
- Env vars: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL=https://your-app.vercel.app`, Cloudinary keys
- Add `app.set('trust proxy', 1)` so secure cookies and rate limiting work behind Render's proxy

**3. Frontend on Vercel**
- Import repo → root directory `client` → framework Vite
- Env var: `VITE_API_URL=https://your-api.onrender.com/api`
- Add `client/vercel.json` so refreshing deep links works:
  ```json
  { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
  ```

**4. Cross-domain cookies**
- Cookie: `secure: true`, `sameSite: 'none'`, `httpOnly: true`
- CORS: `origin: CLIENT_URL`, `credentials: true`
- Some browsers block third-party cookies; if login doesn't persist, use the single-deployment approach or a custom domain with both on subdomains.

### Pre-launch checklist

- [ ] `NODE_ENV=production` set on backend
- [ ] No secrets committed (`git log` check)
- [ ] Strong `JWT_SECRET`
- [ ] Stack traces hidden in error responses
- [ ] CORS origin set to the real frontend URL
- [ ] Indexes created (Mongoose `autoIndex` or run `syncIndexes()` once)
- [ ] Seed an admin account
- [ ] Test register/login/create post on the live site
- [ ] Test on mobile

## Optional: CI with GitHub Actions

`.github/workflows/test.yml`:

```yaml
name: Tests
on: [push, pull_request]
jobs:
  server:
    runs-on: ubuntu-latest
    defaults: { run: { working-directory: server } }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm test
```

## What to Learn Next

Once this is deployed, good follow-ups:
- Convert to **TypeScript**
- Add **refresh tokens** with rotation
- Rebuild the frontend in **Next.js** for SSR/SEO
- Add **Redis** caching for the home feed
- Containerize with **Docker** + `docker-compose`
