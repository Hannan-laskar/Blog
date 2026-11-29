# Phase 5 — Media and Search

**Goal:** Upload images instead of pasting URLs, and search posts by text.
**Estimate:** 4 days
**Depends on:** Phase 4

---

## Image Uploads

### 5.1 — Multer middleware
- **Files:** `server/src/middleware/upload.js`
- **Steps:**
  1. `npm i multer`
  2. Use `memoryStorage()` (the file buffer is sent to Cloudinary) **or** `diskStorage` to `server/uploads/` while learning
  3. `fileFilter`: allow only `image/jpeg`, `image/png` and `image/webp`; otherwise throw `ApiError(400)`
  4. `limits: { fileSize: 2 * 1024 * 1024 }`
  5. Map Multer's `LIMIT_FILE_SIZE` error to a 400 in `errorHandler`
- **Done when:** uploading a 3 MB file or a `.pdf` returns a clear 400.

### 5.2 — Local upload endpoint (learning step)
- **Files:** `controllers/upload.controller.js`, `routes/upload.routes.js`, `app.js`
- **Steps:**
  1. `POST /api/uploads/image` (protect, `upload.single('image')`)
  2. Rename the file to a random name (e.g. `crypto.randomUUID()` + extension), never the user's filename
  3. Serve `/uploads` with `express.static`
  4. Return `{ url }`
- **Done when:** uploading in Postman (form-data) returns a URL that opens the image.

### 5.3 — Switch to Cloudinary
- **Files:** `server/src/config/cloudinary.js`, `upload.controller.js`
- **Steps:**
  1. Create a free Cloudinary account and add the keys to `.env`
  2. `npm i cloudinary`
  3. Upload the buffer with `cloudinary.uploader.upload_stream` into the folder `mern-blog/`, with a transformation that limits the width to 1600px and sets `quality: auto`
  4. Return `secure_url`
- **Done when:** the uploaded image appears in the Cloudinary dashboard, and its URL works.

### 5.4 — ImageUpload component
- **Files:** `client/src/components/ui/ImageUpload.jsx`, `api/upload.api.js`
- **Steps:**
  1. A hidden `<input type="file" accept="image/*">` with a styled drop zone or button
  2. Validate the type and size on the client first
  3. Send `FormData` with axios; show a progress bar with `onUploadProgress`
  4. Show a preview with Remove and Replace buttons
  5. Controlled: `value` (URL) and `onChange(url)`
- **Done when:** you pick a file → see the progress bar → see the preview → the parent receives the URL.

### 5.5 — Use ImageUpload in forms
- **Files:** `PostEditor.jsx`, `SettingsPage.jsx`
- **Steps:**
  1. Replace the cover image URL input in `PostEditor`
  2. Replace the avatar URL input in Settings (use a round preview)
- **Done when:** cover images and avatars can be uploaded from the UI.

### 5.6 — Inline images in posts (optional)
- **Steps:**
  1. Add an "Insert image" button to the editor toolbar
  2. Upload the image, then insert `![alt](url)` at the cursor position in the textarea
- **Done when:** images can be placed inside post content.

## Search

### 5.7 — Text index and search query
- **Files:** `Post.js`, `post.controller.js`
- **Steps:**
  1. Text index with weights: `{ title: 'text', tags: 'text', content: 'text' }`, `weights: { title: 10, tags: 5, content: 1 }`
  2. In `getPosts`, if `search` is given, add `$text: { $search }` and sort by `textScore`
  3. Make sure the index is created (restart the server, or call `Post.syncIndexes()`)
- **Done when:** `GET /api/posts?search=react` returns matching posts ranked by relevance.

### 5.8 — useDebounce hook
- **Files:** `client/src/hooks/useDebounce.js`
- **Steps:**
  1. `useDebounce(value, delay = 300)` built on `useEffect` and `setTimeout`
- **Done when:** exported.

### 5.9 — Navbar search box
- **Files:** `Navbar.jsx`
- **Steps:**
  1. A search input; on Enter, navigate to `/search?q=...`
  2. On mobile, a search icon opens the input
- **Done when:** a search from any page goes to the results page.

### 5.10 — Search page
- **Files:** `pages/SearchPage.jsx`
- **Steps:**
  1. A large input that reads its starting value from `?q=`
  2. Debounce the input, then update the URL, then call `usePosts({ search, page })`
  3. States: an empty query ("Start typing…"), loading, no results ("No posts match 'xyz'"), results with a count
  4. Optional: highlight the matching words in the titles
- **Done when:** search results update as you type, and the URL can be shared. Commit `feat: image uploads and search`.
