// Makes an existing user an admin. Changes nothing else, so it's safe on a
// database with real data (unlike `npm run seed`, which replaces it).
//
// Usage (from server/): npm run make-admin -- <email>
//   e.g. npm run make-admin -- jane@example.com
// Uses MONGO_URI from .env, so it works on whichever database that points to.

import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from '../src/models/User.js';

async function makeAdmin(email) {
  if (!email) {
    throw new Error('Give the email of the user to promote: npm run make-admin -- <email>');
  }

  // Fail after 5s instead of 30s if MongoDB isn't running
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  console.log(`Connected to ${mongoose.connection.name}`);

  // Emails are stored lowercase
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) throw new Error(`No user with the email ${email}`);

  if (user.role === 'admin') {
    console.log(`${user.name} <${user.email}> is already an admin`);
    return;
  }

  const previous = user.role;
  // updateOne: only the role changes (no other validation or hooks needed)
  await User.updateOne({ _id: user._id }, { $set: { role: 'admin' } });
  console.log(`${user.name} <${user.email}> is now an admin (was ${previous})`);
  if (!user.isActive) console.log('Note: this account is banned (isActive is false)');
}

try {
  await makeAdmin(process.argv[2]);
} catch (err) {
  console.error('make-admin failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
