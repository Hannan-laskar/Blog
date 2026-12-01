// Fills the database with realistic sample data for development.
//
// DELETES all users, categories, posts and comments first, then creates:
//   - 1 admin with known credentials and 3 authors
//   - 5 categories
//   - 30 posts (about 70% published) with tags, spread over the past 6 months
//   - 0-6 comments on each published post, with commentCount kept correct
//
// The same data every run (faker is seeded), apart from dates, which are
// relative to today.
//
// Usage (from server/): npm run seed
// Refuses to run when NODE_ENV=production.

import 'dotenv/config';
import mongoose from 'mongoose';
import { faker } from '@faker-js/faker';
import { Category } from '../src/models/Category.js';
import { Comment } from '../src/models/Comment.js';
import { Post } from '../src/models/Post.js';
import { User } from '../src/models/User.js';
import { calcReadingTime, generateUniqueSlug, makeExcerpt } from '../src/utils/postHelpers.js';
import { CATEGORIES } from './categories.js';

const ADMIN = { name: 'Admin User', email: 'admin@example.com', password: 'Admin12345' };
const AUTHOR_PASSWORD = 'Password123';
const AUTHOR_COUNT = 3;
const POST_COUNT = 30;
const PUBLISHED_SHARE = 0.7;
const MAX_COMMENTS_PER_POST = 6;

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.now();
const SIX_MONTHS_AGO = new Date(NOW - 182 * DAY);

// Tags that fit each category (by name), so posts look plausible
const TAGS = {
  Technology: ['ai', 'gadgets', 'startups', 'security', 'cloud', 'mobile'],
  Programming: ['javascript', 'react', 'node', 'mongodb', 'css', 'testing', 'git'],
  Travel: ['europe', 'asia', 'budget-travel', 'hiking', 'city-guide', 'road-trip'],
  Food: ['recipes', 'baking', 'vegan', 'street-food', 'coffee', 'meal-prep'],
  Lifestyle: ['productivity', 'fitness', 'minimalism', 'books', 'habits', 'wellbeing'],
};
const GENERAL_TAGS = ['tips', 'beginners', 'opinion', 'guide', 'personal'];

const TITLE_TEMPLATES = [
  (t) => `A Beginner's Guide to ${t}`,
  (t) => `10 Things I Wish I Knew About ${t}`,
  (t) => `Why ${t} Matters More Than You Think`,
  (t) => `What I Learned From a Year of ${t}`,
  (t) => `The Complete Guide to ${t} in 2026`,
  (t) => `How to Get Started With ${t}`,
  (t) => `${t}: Common Mistakes and How to Avoid Them`,
  (t) => `Rethinking ${t}`,
];

const COMMENTS = [
  'Great post, thanks for sharing!',
  'This was exactly what I needed today.',
  'I had never thought about it this way. Really interesting.',
  'Could you write a follow-up on this? I would love more detail.',
  'Bookmarked. The section about getting started was super helpful.',
  'I tried this last week and it worked really well. Thanks!',
  "I'm not sure I agree with everything, but it's a well-argued piece.",
];

// "budget-travel" -> "Budget Travel"
const titleCase = (s) => s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const randomDateBetween = (from, to) => faker.date.between({ from, to });

/** Markdown with headings, paragraphs, a list and sometimes a code block */
function makeContent(topic, isCode) {
  const paragraphs = (n) => faker.lorem.paragraphs(n, '\n\n');
  const list = faker.helpers
    .multiple(() => `- ${faker.lorem.sentence()}`, { count: { min: 3, max: 5 } })
    .join('\n');
  const code = isCode
    ? `\n\n\`\`\`js\nconst ${faker.word.noun()} = await fetch('/api/posts');\nconsole.log(await ${faker.word.noun()}.json());\n\`\`\``
    : '';

  return [
    paragraphs(2),
    `## Why ${topic}?`,
    paragraphs(faker.number.int({ min: 1, max: 3 })) + code,
    '## Key points',
    list,
    `> ${faker.lorem.sentence()}`,
    '## Wrapping up',
    paragraphs(1),
  ].join('\n\n');
}

async function seedUsers() {
  // save({ timestamps: false }) keeps the createdAt we set, so accounts look
  // older than the posts. The pre-save hook still hashes the password.
  const createUser = async (data) => {
    const joined = randomDateBetween(new Date(NOW - 365 * DAY), SIX_MONTHS_AGO);
    const user = new User({ ...data, createdAt: joined, updatedAt: joined });
    await user.save({ timestamps: false });
    return user;
  };

  const admin = await createUser({
    ...ADMIN,
    role: 'admin',
    bio: 'I look after this blog.',
  });

  const authors = [];
  for (let i = 1; i <= AUTHOR_COUNT; i++) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    authors.push(
      await createUser({
        name: `${firstName} ${lastName}`,
        email: `author${i}@example.com`,
        password: AUTHOR_PASSWORD,
        role: 'author',
        bio: faker.person.bio(),
        // One author without a photo, to show the initials fallback
        avatar: i === AUTHOR_COUNT ? '' : faker.image.avatar(),
      })
    );
  }
  return { admin, authors };
}

async function seedPosts(authors, categories) {
  const posts = [];

  for (let i = 0; i < POST_COUNT; i++) {
    // About 1 in 10 posts has no category
    const category = faker.datatype.boolean(0.9) ? faker.helpers.arrayElement(categories) : null;
    const tagPool = [...(category ? TAGS[category.name] : []), ...GENERAL_TAGS];
    const tags = faker.helpers.arrayElements(tagPool, { min: 1, max: 4 });
    const topic = titleCase(category ? faker.helpers.arrayElement(TAGS[category.name]) : tags[0]);

    const title = faker.helpers.arrayElement(TITLE_TEMPLATES)(topic);
    const content = makeContent(topic, category?.name === 'Programming');
    const published = faker.datatype.boolean(PUBLISHED_SHARE);

    const createdAt = randomDateBetween(SIX_MONTHS_AGO, new Date(NOW - DAY));
    // Published a few days after it was started, never in the future
    const publishedAt = published
      ? new Date(Math.min(createdAt.getTime() + faker.number.int({ max: 3 * DAY }), NOW))
      : null;
    const updatedAt = randomDateBetween(publishedAt ?? createdAt, new Date(NOW));

    const post = new Post({
      title,
      slug: await generateUniqueSlug(title),
      content,
      excerpt: makeExcerpt(content),
      readingTime: calcReadingTime(content),
      // Most posts get a cover; the seed in the URL keeps the picture the same
      coverImage: faker.datatype.boolean(0.75)
        ? `https://picsum.photos/seed/post-${i}/1200/675`
        : '',
      author: faker.helpers.arrayElement(authors)._id,
      category: category?._id ?? null,
      tags,
      status: published ? 'published' : 'draft',
      publishedAt,
      views: published ? faker.number.int({ min: 5, max: 800 }) : 0,
      createdAt,
      updatedAt,
    });
    await post.save({ timestamps: false });
    posts.push(post);
  }
  return posts;
}

async function seedComments(posts, users) {
  let total = 0;

  // The API only allows comments on published posts
  for (const post of posts.filter((p) => p.status === 'published')) {
    const count = faker.number.int({ min: 0, max: MAX_COMMENTS_PER_POST });

    for (let i = 0; i < count; i++) {
      const createdAt = randomDateBetween(post.publishedAt, new Date(NOW));
      const comment = new Comment({
        content: faker.datatype.boolean(0.6)
          ? faker.helpers.arrayElement(COMMENTS)
          : faker.lorem.sentences({ min: 1, max: 3 }),
        post: post._id,
        author: faker.helpers.arrayElement(users)._id,
        createdAt,
        updatedAt: createdAt,
      });
      await comment.save({ timestamps: false });
    }

    // Set from the number actually created, so it's always right
    post.commentCount = count;
    await post.save({ timestamps: false });
    total += count;
  }
  return total;
}

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to seed with NODE_ENV=production: this deletes all data.');
  }

  // Fail after 5s instead of 30s if MongoDB isn't running
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  console.log(`Connected to ${mongoose.connection.name}`);

  // The same data every run
  faker.seed(2026);

  // deleteMany, not drop: keeps the indexes (unique slugs and emails)
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Post.deleteMany({}),
    Comment.deleteMany({}),
  ]);
  console.log('Cleared users, categories, posts and comments');

  // create() runs the hook that sets each category's slug
  const categories = await Category.create(CATEGORIES);
  const { admin, authors } = await seedUsers();
  const posts = await seedPosts(authors, categories);
  const commentTotal = await seedComments(posts, [admin, ...authors]);

  const published = posts.filter((p) => p.status === 'published').length;
  console.log(
    `Created ${1 + authors.length} users, ${categories.length} categories, ` +
      `${posts.length} posts (${published} published, ${posts.length - published} drafts) ` +
      `and ${commentTotal} comments`
  );
  console.log('\nLog in with:');
  console.log(`  admin    ${ADMIN.email} / ${ADMIN.password}`);
  for (const a of authors) console.log(`  author   ${a.email} / ${AUTHOR_PASSWORD}  (${a.name})`);
}

try {
  await seed();
} catch (err) {
  console.error('Seeding failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
