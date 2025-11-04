const resourceService = require('../services/resourceService');

/**
 * Resource Controller
 * Handles all mental health resource endpoints
 */

/**
 * Get all resources with optional filters
 * GET /api/resources?type=relaxation&category=anxiety&limit=10
 */
const getAllResources = async (req, res) => {
  try {
    const filters = {
      type: req.query.type,
      category: req.query.category,
      isActive: req.query.isActive !== 'false', // default true
      limit: parseInt(req.query.limit) || 50
    };

    const result = await resourceService.getAllResources(filters);

    res.json(result);

  } catch (error) {
    console.error('Error getting resources:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve resources'
    });
  }
};

/**
 * Get resources by type
 * GET /api/resources/type/:type
 */
const getResourcesByType = async (req, res) => {
  try {
    const { type } = req.params;

    const validTypes = [
      'relaxation', 'crisis-hotline', 'peer-support', 'meditation',
      'breathing-exercise', 'article', 'video', 'app', 'emergency',
      'counseling-service', 'workshop', 'self-help'
    ];

    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        error: `Invalid type. Must be one of: ${validTypes.join(', ')}`
      });
    }

    const result = await resourceService.getResourcesByType(type);

    res.json(result);

  } catch (error) {
    console.error('Error getting resources by type:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve resources'
    });
  }
};

/**
 * Get resources by category
 * GET /api/resources/category/:category
 */
const getResourcesByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    const validCategories = [
      'anxiety', 'depression', 'stress', 'crisis',
      'general-wellness', 'academic-support', 'relationships',
      'sleep', 'exercise', 'nutrition'
    ];

    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        error: `Invalid category. Must be one of: ${validCategories.join(', ')}`
      });
    }

    const result = await resourceService.getResourcesByCategory(category);

    res.json(result);

  } catch (error) {
    console.error('Error getting resources by category:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve resources'
    });
  }
};

/**
 * Get emergency/crisis resources
 * GET /api/resources/emergency
 */
const getEmergencyResources = async (req, res) => {
  try {
    const result = await resourceService.getEmergencyResources();

    res.json(result);

  } catch (error) {
    console.error('Error getting emergency resources:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve emergency resources'
    });
  }
};

/**
 * Search resources
 * GET /api/resources/search?q=anxiety
 */
const searchResources = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        error: 'Search query parameter (q) is required'
      });
    }

    const result = await resourceService.searchResources(q);

    res.json(result);

  } catch (error) {
    console.error('Error searching resources:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to search resources'
    });
  }
};

/**
 * Get popular resources
 * GET /api/resources/popular?limit=10
 */
const getPopularResources = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const result = await resourceService.getPopularResources(limit);

    res.json(result);

  } catch (error) {
    console.error('Error getting popular resources:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve popular resources'
    });
  }
};

/**
 * Get resource by ID
 * GET /api/resources/:id
 */
const getResourceById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await resourceService.getResourceById(id);

    res.json(result);

  } catch (error) {
    console.error('Error getting resource:', error);
    const statusCode = error.message === 'Resource not found' ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message || 'Failed to retrieve resource'
    });
  }
};

/**
 * Track resource usage
 * POST /api/resources/:id/track
 */
const trackResourceUsage = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await resourceService.trackResourceUsage(id);

    res.json(result);

  } catch (error) {
    console.error('Error tracking resource usage:', error);
    const statusCode = error.message === 'Resource not found' ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message || 'Failed to track resource usage'
    });
  }
};

/**
 * Get resources for specific intent (used by chatbot)
 * GET /api/resources/intent/:intent
 */
const getResourcesForIntent = async (req, res) => {
  try {
    const { intent } = req.params;

    const result = await resourceService.getResourcesForIntent(intent);

    res.json(result);

  } catch (error) {
    console.error('Error getting resources for intent:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve resources'
    });
  }
};

/**
 * Create new resource (admin)
 * POST /api/resources
 */
const createResource = async (req, res) => {
  try {
    const resourceData = req.body;

    const result = await resourceService.createResource(resourceData);

    res.status(201).json(result);

  } catch (error) {
    console.error('Error creating resource:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to create resource'
    });
  }
};

/**
 * Update resource (admin)
 * PUT /api/resources/:id
 */
const updateResource = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const result = await resourceService.updateResource(id, updateData);

    res.json(result);

  } catch (error) {
    console.error('Error updating resource:', error);
    const statusCode = error.message === 'Resource not found' ? 404 : 400;
    res.status(statusCode).json({
      success: false,
      error: error.message || 'Failed to update resource'
    });
  }
};

/**
 * Delete resource (admin)
 * DELETE /api/resources/:id
 */
const deleteResource = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await resourceService.deleteResource(id);

    res.json(result);

  } catch (error) {
    console.error('Error deleting resource:', error);
    const statusCode = error.message === 'Resource not found' ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message || 'Failed to delete resource'
    });
  }
};

/**
 * Get resource statistics (admin)
 * GET /api/resources/stats/overview
 */
const getResourceStatistics = async (req, res) => {
  try {
    const result = await resourceService.getResourceStatistics();

    res.json(result);

  } catch (error) {
    console.error('Error getting resource statistics:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve statistics'
    });
  }
};

module.exports = {
  getAllResources,
  getResourcesByType,
  getResourcesByCategory,
  getEmergencyResources,
  searchResources,
  getPopularResources,
  getResourceById,
  trackResourceUsage,
  getResourcesForIntent,
  createResource,
  updateResource,
  deleteResource,
  getResourceStatistics
};