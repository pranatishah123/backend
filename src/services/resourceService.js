const Resource = require('../models/Resource');

/**
 * Resource Service
 * Handles all mental health resource operations
 */

// Get all resources
const getAllResources = async (filters = {}) => {
  try {
    const { type, category, isActive = true, limit = 50 } = filters;

    const query = { isActive };

    if (type) {
      query.type = type;
    }

    if (category) {
      query.category = category;
    }

    const resources = await Resource.find(query)
      .sort({ rating: -1, usageCount: -1 })
      .limit(limit);

    return {
      success: true,
      resources,
      count: resources.length
    };
  } catch (error) {
    console.error('Error getting all resources:', error);
    throw new Error('Failed to retrieve resources');
  }
};

// Get resources by type
const getResourcesByType = async (type) => {
  try {
    const resources = await Resource.getByType(type);

    return {
      success: true,
      type,
      resources,
      count: resources.length
    };
  } catch (error) {
    console.error('Error getting resources by type:', error);
    throw new Error(`Failed to retrieve ${type} resources`);
  }
};

// Get resources by category
const getResourcesByCategory = async (category) => {
  try {
    const resources = await Resource.getByCategory(category);

    return {
      success: true,
      category,
      resources,
      count: resources.length
    };
  } catch (error) {
    console.error('Error getting resources by category:', error);
    throw new Error(`Failed to retrieve ${category} resources`);
  }
};

// Get emergency/crisis resources
const getEmergencyResources = async () => {
  try {
    const resources = await Resource.getEmergencyResources();

    // Also include crisis hotlines
    const crisisHotlines = await Resource.find({
      type: 'crisis-hotline',
      isActive: true
    }).sort({ rating: -1 });

    return {
      success: true,
      emergencyResources: resources,
      crisisHotlines,
      total: resources.length + crisisHotlines.length
    };
  } catch (error) {
    console.error('Error getting emergency resources:', error);
    throw new Error('Failed to retrieve emergency resources');
  }
};

// Search resources
const searchResources = async (query) => {
  try {
    if (!query || query.trim() === '') {
      throw new Error('Search query is required');
    }

    const resources = await Resource.searchResources(query);

    return {
      success: true,
      query,
      resources,
      count: resources.length
    };
  } catch (error) {
    console.error('Error searching resources:', error);
    throw error;
  }
};

// Get popular resources
const getPopularResources = async (limit = 10) => {
  try {
    const resources = await Resource.getPopular(limit);

    return {
      success: true,
      resources,
      count: resources.length
    };
  } catch (error) {
    console.error('Error getting popular resources:', error);
    throw new Error('Failed to retrieve popular resources');
  }
};

// Get resource by ID
const getResourceById = async (resourceId) => {
  try {
    const resource = await Resource.findById(resourceId);

    if (!resource) {
      throw new Error('Resource not found');
    }

    // Increment usage count
    await resource.incrementUsage();

    return {
      success: true,
      resource
    };
  } catch (error) {
    console.error('Error getting resource:', error);
    throw error;
  }
};

// Track resource usage
const trackResourceUsage = async (resourceId) => {
  try {
    const resource = await Resource.findById(resourceId);

    if (!resource) {
      throw new Error('Resource not found');
    }

    await resource.incrementUsage();

    return {
      success: true,
      message: 'Resource usage tracked',
      usageCount: resource.usageCount
    };
  } catch (error) {
    console.error('Error tracking resource usage:', error);
    throw error;
  }
};

// Get resources for specific intent
const getResourcesForIntent = async (intent) => {
  try {
    let resources = [];

    switch (intent) {
      case 'FEELING_ANXIOUS':
        resources = await Resource.find({
          category: 'anxiety',
          isActive: true
        }).sort({ rating: -1 }).limit(5);
        break;

      case 'FEELING_SAD':
        resources = await Resource.find({
          category: 'depression',
          isActive: true
        }).sort({ rating: -1 }).limit(5);
        break;

      case 'FIRST_AID_SUPPORT':
        resources = await Resource.find({
          $or: [
            { isEmergency: true },
            { type: 'crisis-hotline' }
          ],
          isActive: true
        }).sort({ rating: -1 });
        break;

      case 'RESOURCE_RELAXATION':
        resources = await Resource.find({
          type: { $in: ['relaxation', 'meditation', 'breathing-exercise'] },
          isActive: true
        }).sort({ rating: -1 }).limit(5);
        break;

      case 'PEER_SUPPORT':
        resources = await Resource.find({
          type: 'peer-support',
          isActive: true
        }).sort({ rating: -1 }).limit(5);
        break;

      default:
        resources = await Resource.find({
          category: 'general-wellness',
          isActive: true
        }).sort({ rating: -1 }).limit(5);
    }

    return {
      success: true,
      intent,
      resources,
      count: resources.length
    };
  } catch (error) {
    console.error('Error getting resources for intent:', error);
    throw new Error(`Failed to retrieve resources for ${intent}`);
  }
};

// Create new resource (admin function)
const createResource = async (resourceData) => {
  try {
    const {
      title,
      description,
      type,
      category,
      content,
      url,
      contactInfo,
      tags,
      isEmergency
    } = resourceData;

    // Validate required fields
    if (!title || !description || !type || !category) {
      throw new Error('Missing required fields: title, description, type, category');
    }

    const resource = new Resource({
      title,
      description,
      type,
      category,
      content,
      url,
      contactInfo,
      tags,
      isEmergency: isEmergency || false,
      isActive: true
    });

    await resource.save();

    return {
      success: true,
      resource,
      message: 'Resource created successfully'
    };
  } catch (error) {
    console.error('Error creating resource:', error);
    throw error;
  }
};

// Update resource (admin function)
const updateResource = async (resourceId, updateData) => {
  try {
    const resource = await Resource.findById(resourceId);

    if (!resource) {
      throw new Error('Resource not found');
    }

    // Update fields
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        resource[key] = updateData[key];
      }
    });

    await resource.save();

    return {
      success: true,
      resource,
      message: 'Resource updated successfully'
    };
  } catch (error) {
    console.error('Error updating resource:', error);
    throw error;
  }
};

// Delete resource (admin function)
const deleteResource = async (resourceId) => {
  try {
    const resource = await Resource.findById(resourceId);

    if (!resource) {
      throw new Error('Resource not found');
    }

    // Soft delete - mark as inactive
    resource.isActive = false;
    await resource.save();

    return {
      success: true,
      message: 'Resource deleted successfully'
    };
  } catch (error) {
    console.error('Error deleting resource:', error);
    throw error;
  }
};

// Get resource statistics
const getResourceStatistics = async () => {
  try {
    const totalResources = await Resource.countDocuments({ isActive: true });
    const emergencyResources = await Resource.countDocuments({ isEmergency: true, isActive: true });
    
    const byType = await Resource.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const byCategory = await Resource.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const mostUsed = await Resource.find({ isActive: true })
      .sort({ usageCount: -1 })
      .limit(10)
      .select('title type category usageCount rating');

    return {
      success: true,
      statistics: {
        totalResources,
        emergencyResources,
        byType,
        byCategory,
        mostUsed
      }
    };
  } catch (error) {
    console.error('Error getting resource statistics:', error);
    throw new Error('Failed to retrieve resource statistics');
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