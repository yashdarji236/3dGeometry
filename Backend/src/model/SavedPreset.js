const mongoose = require('mongoose');

const SavedPresetSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    projectId: { type: String, default: 'default', index: true },
    componentSlug: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    isFavorite: { type: Boolean, default: false },
    config: { type: mongoose.Schema.Types.Mixed, required: true },
    prompt: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SavedPreset', SavedPresetSchema);
