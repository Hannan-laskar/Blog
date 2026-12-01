import mongoose from 'mongoose';
import slugify from 'slugify';

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      unique: true,
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [30, 'Name must be at most 30 characters'],
    },
    // URL-friendly version of the name: "Web Development" -> "web-development"
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [200, 'Description must be at most 200 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Build the slug from the name. Runs before validation so the required
// check on slug passes. Mongoose 9: async hook, no next().
categorySchema.pre('validate', async function () {
  if (this.isModified('name') && this.name) {
    // strict removes characters that aren't safe in URLs
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
});

export const Category = mongoose.model('Category', categorySchema);
