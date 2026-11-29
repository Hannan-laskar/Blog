# 04 — Database Design

## Entity Relationships

```
User 1 ──── * Post         (a user writes many posts)
User 1 ──── * Comment      (a user writes many comments)
Post 1 ──── * Comment      (a post has many comments)
Category 1 ── * Post       (a post belongs to one category)
User * ──── * Post         (likes, bookmarks — stored as arrays of ObjectIds)
Comment 1 ── * Comment     (replies — stretch, via parentComment)
```

### Embed vs. Reference — the decisions

| Data | Choice | Reason |
|------|--------|--------|
| Post → author | **Reference** | Author profile changes shouldn't require updating every post |
| Post → comments | **Reference** (separate collection) | Comments can grow without limit; MongoDB docs max out at 16 MB |
| Post → tags | **Embed** (array of strings) | Small, simple, queried directly |
| Post → likes | **Embed** array of user IDs | Fine for a practice app; use a separate `Like` collection at scale |

## Schemas

### User

```js
const userSchema = new mongoose.Schema(
  {
    name:      { type: String, required: true, trim: true, maxlength: 50 },
    email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:  { type: String, required: true, minlength: 8, select: false },
    role:      { type: String, enum: ['user', 'author', 'admin'], default: 'author' },
    avatar:    { type: String, default: '' },
    bio:       { type: String, maxlength: 300, default: '' },
    bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }],   // stretch
    isActive:  { type: Boolean, default: true },                          // for banning
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};
```

> `select: false` means the password is never returned unless you explicitly do `.select('+password')` (only needed at login).

### Post

```js
const postSchema = new mongoose.Schema(
  {
    title:       { type: String, required: true, trim: true, maxlength: 150 },
    slug:        { type: String, required: true, unique: true, lowercase: true },
    excerpt:     { type: String, maxlength: 300 },
    content:     { type: String, required: true },
    coverImage:  { type: String, default: '' },
    author:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category:    { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    tags:        [{ type: String, lowercase: true, trim: true }],
    status:      { type: String, enum: ['draft', 'published'], default: 'draft' },
    publishedAt: { type: Date },
    likes:       [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],  // stretch
    views:       { type: Number, default: 0 },                              // stretch
    readingTime: { type: Number, default: 1 },                              // minutes
    commentCount:{ type: Number, default: 0 },                              // denormalized
  },
  { timestamps: true }
);

postSchema.index({ status: 1, publishedAt: -1 });  // home feed
postSchema.index({ author: 1, createdAt: -1 });    // author's posts
postSchema.index({ tags: 1 });
postSchema.index({ category: 1 });
postSchema.index({ title: 'text', content: 'text', tags: 'text' }); // search
```

**Pre-save logic** (in a `pre('validate')` hook or the controller):
- Generate `slug` from `title` with `slugify`; if taken, append a short suffix (e.g. `my-post-4f2a`)
- Generate `excerpt` from first ~200 chars of content if not provided
- Compute `readingTime = Math.ceil(wordCount / 200)`
- Set `publishedAt` the first time `status` becomes `published`

### Comment

```js
const commentSchema = new mongoose.Schema(
  {
    content:       { type: String, required: true, trim: true, maxlength: 1000 },
    post:          { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
    author:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    parentComment: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null }, // stretch
  },
  { timestamps: true }
);

commentSchema.index({ post: 1, createdAt: -1 });
```

Update `Post.commentCount` with `$inc` when a comment is created or deleted.

### Category

```js
const categorySchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, unique: true, trim: true },
    slug:        { type: String, required: true, unique: true },
    description: { type: String, maxlength: 200 },
  },
  { timestamps: true }
);
```

## Common Queries

```js
// Home feed: published posts, newest first, page 2, 10 per page
Post.find({ status: 'published' })
  .sort({ publishedAt: -1 })
  .skip(10).limit(10)
  .populate('author', 'name avatar')
  .populate('category', 'name slug')
  .select('-content');            // don't send full content in list views

// Single post by slug
Post.findOne({ slug, status: 'published' }).populate('author', 'name avatar bio');

// Search
Post.find({ $text: { $search: q }, status: 'published' }, { score: { $meta: 'textScore' } })
  .sort({ score: { $meta: 'textScore' } });

// Toggle like (atomic)
Post.updateOne({ _id }, { $addToSet: { likes: userId } });   // like
Post.updateOne({ _id }, { $pull:     { likes: userId } });   // unlike
```

## Cascade Deletes

MongoDB doesn't cascade automatically. Handle these in the controller:

- **Delete post** → delete its comments; remove it from users' bookmarks
- **Delete user** → decide: delete their posts, or keep them and show "Deleted user"
- **Delete category** → set `category: null` on affected posts, or block deletion if in use

## Seed Data

Write `server/scripts/seed.js` to create:
- 1 admin, 3 authors
- 5 categories (e.g. Technology, Travel, Food, Lifestyle, Programming)
- 30 posts (mix of drafts and published), with random tags
- A few comments per post

Use `@faker-js/faker` for realistic text. Run with `npm run seed`.
