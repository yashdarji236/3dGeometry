const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    subscription: {
      tier: { type: String, enum: ['free', 'pro'], default: 'free' },
      status: { type: String, enum: ['active', 'canceled', 'expired'], default: 'active' },
      expiresAt: { type: Date, default: null },
      provider: { type: String, default: 'geokit-billing' },
    },
    favorites: [{ type: String }], // component slugs
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);
