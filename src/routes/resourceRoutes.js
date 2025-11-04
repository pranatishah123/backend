const express = require('express');
const router = express.Router();
const resourceController = require('../controllers/resourceController');

/**
 * Resource Routes
 * Base path: /api/resources
 */

// Get all resources with filters
router.get('/', resourceController.getAllResources);

// Get resource statistics (admin)
router.get('/stats/overview', resourceController.getResourceStatistics);

// Get emergency resources
router.get('/emergency', resourceController.getEmergencyResources);

// Get popular resources
router.get('/popular', resourceController.getPopularResources);

// Search resources
router.get('/search', resourceController.searchResources);

// Get resources by type
router.get('/type/:type', resourceController.getResourcesByType);

// Get resources by category
router.get('/category/:category', resourceController.getResourcesByCategory);

// Get resources for specific intent
router.get('/intent/:intent', resourceController.getResourcesForIntent);

// Get resource by ID
router.get('/:id', resourceController.getResourceById);

// Create new resource (admin)
router.post('/', resourceController.createResource);

// Track resource usage
router.post('/:id/track', resourceController.trackResourceUsage);

// Update resource (admin)
router.put('/:id', resourceController.updateResource);

// Delete resource (admin)
router.delete('/:id', resourceController.deleteResource);

module.exports = router;