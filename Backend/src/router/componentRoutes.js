const express = require('express');
const {
  listComponents,
  getCategories,
  getComponentBySlug,
  listProjects,
  createProject,
  listPresets,
  savePreset,
  updatePreset,
  duplicatePreset,
  deletePreset,
} = require('../controller/componentController');
const { register, login, getMe, toggleFavoriteComponent } = require('../controller/authController');
const { getBillingStatus, createCheckoutSession, cancelSubscription } = require('../controller/billingController');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// Public / optionalAuth Geometry Catalog
router.get('/components', optionalAuth, listComponents);
router.get('/categories', getCategories);
router.get('/components/:slug', optionalAuth, getComponentBySlug);

// Authentication
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/me', requireAuth, getMe);
router.post('/auth/favorites/:slug', requireAuth, toggleFavoriteComponent);

// User Projects & Saved Presets (Protected)
router.get('/projects', requireAuth, listProjects);
router.post('/projects', requireAuth, createProject);
router.get('/presets', requireAuth, listPresets);
router.post('/presets', requireAuth, savePreset);
router.patch('/presets/:id', requireAuth, updatePreset);
router.post('/presets/:id/duplicate', requireAuth, duplicatePreset);
router.delete('/presets/:id', requireAuth, deletePreset);

// Billing & Entitlements
router.get('/billing/status', optionalAuth, getBillingStatus);
router.post('/billing/checkout', requireAuth, createCheckoutSession);
router.post('/billing/cancel', requireAuth, cancelSubscription);

module.exports = router;
