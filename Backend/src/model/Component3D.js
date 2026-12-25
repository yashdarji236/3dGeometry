const mongoose = require('mongoose');

const Component3DSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    referenceImage: { type: String, default: '' },
    category: { type: String, required: true, index: true },
    subCategory: { type: String, default: '' },
    geometryType: { type: String, required: true },
    description: { type: String, required: true },
    visualConcept: { type: String, default: '' },
    howItWorks: { type: String, default: '' },
    difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Intermediate' },
    subscriptionTier: { type: String, enum: ['free', 'pro'], default: 'free', index: true },
    technology: { type: String, default: 'Three.js / WebGL' },
    featured: { type: Boolean, default: false },
    defaultRenderMode: { type: String, enum: ['solid', 'wireframe', 'hybrid'], default: 'solid' },
    params: { type: mongoose.Schema.Types.Mixed, default: {} },
    supportedParameters: { type: [mongoose.Schema.Types.Mixed], default: [] },
    exportCapabilities: {
      type: [String],
      default: ['React', 'R3F', 'Three.js', 'Prompt', 'JSON', 'GLB'],
    },
    defaultColors: {
      primary: { type: String, default: '#C5F36A' },
      wireframe: { type: String, default: '#F4F5F6' },
      emissive: { type: String, default: '#10B981' },
      background: { type: String, default: '#090A0C' },
    },
    defaultMotion: {
      autoMove: { type: Boolean, default: true },
      autoPreset: { type: String, default: 'orbitSpin' },
      rotSpeedX: { type: Number, default: 0.004 },
      rotSpeedY: { type: Number, default: 0.009 },
      rotSpeedZ: { type: Number, default: 0.002 },
      floatAmplitude: { type: Number, default: 0.14 },
      floatFrequency: { type: Number, default: 1.4 },
      touchMove: { type: Boolean, default: true },
      touchInertia: { type: Number, default: 0.92 },
      springBack: { type: Boolean, default: false },
      sizeOnMove: { type: Boolean, default: true },
      sizeSensitivity: { type: Number, default: 0.25 },
      minScale: { type: Number, default: 0.78 },
      maxScale: { type: Number, default: 1.42 },
    },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Component3D', Component3DSchema);
