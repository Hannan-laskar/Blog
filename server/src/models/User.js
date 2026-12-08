import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name must be at most 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email is invalid'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      // Never returned by queries unless asked for with .select('+password')
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'author', 'admin'],
      default: 'author',
    },
    avatar: { type: String, default: '' },
    bio: {
      type: String,
      maxlength: [300, 'Bio must be at most 300 characters'],
      default: '',
    },
    // false = banned; checked by the auth middleware
    isActive: { type: Boolean, default: true },
    // Saved posts, oldest first (newest at the end). Private: only the user
    // sees them, through GET /api/users/me/bookmarks.
    bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }],
  },
  {
    timestamps: true,
    toJSON: {
      // Strip private fields whenever a user is sent in a response
      transform(doc, ret) {
        delete ret.password;
        delete ret.__v;
        // Can grow long; pages ask for isBookmarked or the bookmarks list
        delete ret.bookmarks;
        return ret;
      },
    },
  }
);

// Finding who saved a post, to remove it from their bookmarks when it's deleted
userSchema.index({ bookmarks: 1 });

// Hash the password when it's new or changed (not on every save).
// Mongoose 9 pre hooks are async functions and no longer take next().
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

// Compare a plain-text password with the stored hash.
// The user must have been loaded with .select('+password').
userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model('User', userSchema);
