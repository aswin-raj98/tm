import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    preferences: {
      theme: {
        type: String,
        enum: ['sunrise', 'ocean', 'forest'],
        default: 'sunrise',
      },
      defaultPriority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium',
      },
      dailyDigest: {
        type: Boolean,
        default: true,
      },
      summaryStyle: {
        type: String,
        enum: ['compact', 'balanced', 'detailed'],
        default: 'balanced',
      },
    },
  },
  { timestamps: true }
);

UserSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 10);
});

UserSchema.methods.comparePassword = async function comparePassword(password) {
  return bcrypt.compare(password, this.password);
};

const User = mongoose.model('User', UserSchema);

export default User;
