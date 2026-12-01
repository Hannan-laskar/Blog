// Adds the starter categories. Safe to run any number of times: existing
// categories are updated, never duplicated, and nothing else is touched.
//
// Usage (from server/): npm run seed:categories

import 'dotenv/config';
import mongoose from 'mongoose';
import slugify from 'slugify';
import { Category } from '../src/models/Category.js';

const CATEGORIES = [
  { name: 'Technology', description: 'Gadgets, software and the tech industry' },
  { name: 'Programming', description: 'Code, tools and developer life' },
  { name: 'Travel', description: 'Trips, places and travel tips' },
  { name: 'Food', description: 'Recipes, restaurants and cooking' },
  { name: 'Lifestyle', description: 'Health, habits and everyday life' },
];

async function seed() {
  // Fail after 5s instead of 30s if MongoDB isn't running
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  console.log(`Connected to ${mongoose.connection.name}`);

  let created = 0;
  let updated = 0;

  for (const { name, description } of CATEGORIES) {
    // Match on slug, the same way the unique index does
    const slug = slugify(name, { lower: true, strict: true });
    const existing = await Category.findOne({ slug });

    if (existing) {
      existing.name = name;
      existing.description = description;
      await existing.save();
      updated++;
    } else {
      // create() runs the pre('validate') hook that sets the slug
      // (findOneAndUpdate with upsert would skip it)
      await Category.create({ name, description });
      created++;
    }
  }

  const total = await Category.countDocuments();
  console.log(`Categories: ${created} created, ${updated} updated, ${total} in total`);
}

try {
  await seed();
} catch (err) {
  console.error('Seeding failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
