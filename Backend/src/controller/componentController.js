const { isDBConnected } = require('../bd_config/db');
const SavedPreset = require('../model/SavedPreset');
const Project = require('../model/Project');
const { PLANS } = require('./billingController');

const memoryPresets = [];
const memoryProjects = [];
// Projects
async function listProjects(req, res) {
  try {
    const userId = String(req.user._id || req.user.id);
    if (isDBConnected()) {
      const items = await Project.find({ userId }).sort({ createdAt: -1 }).lean();
      return res.json({ items });
    }
    const items = memoryProjects.filter((p) => p.userId === userId);
    return res.json({ items });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function createProject(req, res) {
  try {
    const userId = String(req.user._id || req.user.id);
    const { name, description = '' } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'Project name is required' });

    if (isDBConnected()) {
      const project = await Project.create({ userId, name: name.trim(), description });
      return res.status(201).json(project);
    }
    const project = { _id: `proj-${Date.now()}`, userId, name: name.trim(), description, createdAt: new Date().toISOString() };
    memoryProjects.unshift(project);
    return res.status(201).json(project);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

// User-owned Presets
async function listPresets(req, res) {
  try {
    const userId = String(req.user._id || req.user.id);
    const { slug, projectId } = req.query;
    if (isDBConnected()) {
      const filter = { userId };
      if (slug) filter.componentSlug = slug;
      if (projectId && projectId !== 'all') filter.projectId = projectId;
      const items = await SavedPreset.find(filter).sort({ createdAt: -1 }).lean();
      return res.json({ items });
    }
    const items = memoryPresets.filter((p) => {
      if (p.userId !== userId) return false;
      if (slug && p.componentSlug !== slug) return false;
      if (projectId && projectId !== 'all' && p.projectId !== projectId) return false;
      return true;
    });
    return res.json({ items });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function savePreset(req, res) {
  try {
    const userId = String(req.user._id || req.user.id);
    const { componentSlug, title, config, prompt, projectId = 'default' } = req.body;
    if (!componentSlug || !title || !config || !prompt) {
      return res.status(400).json({ error: 'componentSlug, title, config, and prompt are required' });
    }

    const tier = req.effectiveTier || 'free';
    const maxPresets = PLANS[tier].limits.maxPresets;
    const currentCount = isDBConnected()
      ? await SavedPreset.countDocuments({ userId })
      : memoryPresets.filter((p) => p.userId === userId).length;

    if (currentCount >= maxPresets) {
      return res.status(403).json({
        error: `Free plan allows up to ${maxPresets} saved presets. Upgrade to Pro for up to 200 presets.`,
        code: 'PRO_REQUIRED',
      });
    }

    if (isDBConnected()) {
      const preset = await SavedPreset.create({ userId, projectId, componentSlug, title: title.trim(), config, prompt });
      return res.status(201).json(preset);
    }
    const preset = {
      _id: `pre-${Date.now()}`,
      userId,
      projectId,
      componentSlug,
      title: title.trim(),
      isFavorite: false,
      config,
      prompt,
      createdAt: new Date().toISOString(),
    };
    memoryPresets.unshift(preset);
    return res.status(201).json(preset);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function updatePreset(req, res) {
  try {
    const userId = String(req.user._id || req.user.id);
    const { id } = req.params;
    const { title, projectId, isFavorite } = req.body;

    if (isDBConnected()) {
      const preset = await SavedPreset.findOne({ _id: id, userId });
      if (!preset) return res.status(404).json({ error: 'Preset not found' });
      if (title !== undefined) preset.title = title.trim();
      if (projectId !== undefined) preset.projectId = projectId;
      if (isFavorite !== undefined) preset.isFavorite = Boolean(isFavorite);
      await preset.save();
      return res.json(preset);
    }

    const preset = memoryPresets.find((p) => p._id === id && p.userId === userId);
    if (!preset) return res.status(404).json({ error: 'Preset not found' });
    if (title !== undefined) preset.title = title.trim();
    if (projectId !== undefined) preset.projectId = projectId;
    if (isFavorite !== undefined) preset.isFavorite = Boolean(isFavorite);
    return res.json(preset);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function duplicatePreset(req, res) {
  try {
    const userId = String(req.user._id || req.user.id);
    const { id } = req.params;

    if (isDBConnected()) {
      const src = await SavedPreset.findOne({ _id: id, userId }).lean();
      if (!src) return res.status(404).json({ error: 'Preset not found' });
      const copy = await SavedPreset.create({
        userId,
        projectId: src.projectId,
        componentSlug: src.componentSlug,
        title: `${src.title} (Copy)`,
        isFavorite: false,
        config: src.config,
        prompt: src.prompt,
      });
      return res.status(201).json(copy);
    }

    const src = memoryPresets.find((p) => p._id === id && p.userId === userId);
    if (!src) return res.status(404).json({ error: 'Preset not found' });
    const copy = {
      ...src,
      _id: `pre-${Date.now()}`,
      title: `${src.title} (Copy)`,
      isFavorite: false,
      createdAt: new Date().toISOString(),
    };
    memoryPresets.unshift(copy);
    return res.status(201).json(copy);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function deletePreset(req, res) {
  try {
    const userId = String(req.user._id || req.user.id);
    const { id } = req.params;
    if (isDBConnected()) {
      const deleted = await SavedPreset.findOneAndDelete({ _id: id, userId });
      if (!deleted) return res.status(404).json({ error: 'Preset not found' });
      return res.json({ deleted: true });
    }
    const idx = memoryPresets.findIndex((p) => p._id === id && p.userId === userId);
    if (idx < 0) return res.status(404).json({ error: 'Preset not found' });
    memoryPresets.splice(idx, 1);
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = {
  listProjects,
  createProject,
  listPresets,
  savePreset,
  updatePreset,
  duplicatePreset,
  deletePreset,
};
