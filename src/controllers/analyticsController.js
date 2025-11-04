const analyticsService = require('../services/analyticsService');

/**
 * Analytics Controller
 * Handles all analytics and reporting endpoints
 */

/**
 * Get conversation statistics
 * GET /api/analytics/conversations?startDate=2024-01-01&endDate=2024-12-31
 */
const getConversationStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    const result = await analyticsService.getConversationStats(start, end);

    res.json(result);

  } catch (error) {
    console.error('Error getting conversation stats:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve conversation statistics'
    });
  }
};

/**
 * Get intent trends
 * GET /api/analytics/trends/intents?days=30
 */
const getIntentTrends = async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;

    if (days < 1 || days > 365) {
      return res.status(400).json({
        success: false,
        error: 'Days must be between 1 and 365'
      });
    }

    const result = await analyticsService.getIntentTrends(days);

    res.json(result);

  } catch (error) {
    console.error('Error getting intent trends:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve intent trends'
    });
  }
};

/**
 * Get crisis analytics
 * GET /api/analytics/crisis?startDate=2024-01-01&endDate=2024-12-31
 */
const getCrisisAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    const result = await analyticsService.getCrisisAnalytics(start, end);

    res.json(result);

  } catch (error) {
    console.error('Error getting crisis analytics:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve crisis analytics'
    });
  }
};

/**
 * Get booking analytics
 * GET /api/analytics/bookings?startDate=2024-01-01&endDate=2024-12-31
 */
const getBookingAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    const result = await analyticsService.getBookingAnalytics(start, end);

    res.json(result);

  } catch (error) {
    console.error('Error getting booking analytics:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve booking analytics'
    });
  }
};

/**
 * Get user engagement metrics
 * GET /api/analytics/engagement?days=30
 */
const getUserEngagement = async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;

    if (days < 1 || days > 365) {
      return res.status(400).json({
        success: false,
        error: 'Days must be between 1 and 365'
      });
    }

    const result = await analyticsService.getUserEngagement(days);

    res.json(result);

  } catch (error) {
    console.error('Error getting user engagement:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve user engagement'
    });
  }
};

/**
 * Get comprehensive dashboard data
 * GET /api/analytics/dashboard?startDate=2024-01-01&endDate=2024-12-31
 */
const getDashboardData = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Default to last 30 days if not specified
    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

    const result = await analyticsService.getDashboardData(start, end);

    res.json(result);

  } catch (error) {
    console.error('Error getting dashboard data:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve dashboard data'
    });
  }
};

/**
 * Get active conversations
 * GET /api/analytics/active-conversations
 */
const getActiveConversations = async (req, res) => {
  try {
    const Conversation = require('../models/Conversation');
    
    const activeConversations = await Conversation.find({
      status: 'active',
      isActive: true
    })
    .sort({ updatedAt: -1 })
    .limit(50)
    .select('sessionId studentName startTime totalMessages primaryIntent crisisDetected');

    res.json({
      success: true,
      count: activeConversations.length,
      conversations: activeConversations
    });

  } catch (error) {
    console.error('Error getting active conversations:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve active conversations'
    });
  }
};

/**
 * Get conversations needing review
 * GET /api/analytics/review-needed
 */
const getConversationsNeedingReview = async (req, res) => {
  try {
    const Conversation = require('../models/Conversation');
    
    const conversations = await Conversation.find({
      needsReview: true
    })
    .sort({ createdAt: -1 })
    .limit(50)
    .select('sessionId studentName studentEmail crisisDetected primaryIntent overallSentiment createdAt');

    res.json({
      success: true,
      count: conversations.length,
      conversations
    });

  } catch (error) {
    console.error('Error getting conversations needing review:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve conversations'
    });
  }
};

/**
 * Get high-risk users
 * GET /api/analytics/high-risk-users
 */
const getHighRiskUsers = async (req, res) => {
  try {
    const User = require('../models/User');
    
    const users = await User.find({
      'riskAssessment.level': { $in: ['high', 'critical'] },
      isActive: true
    })
    .sort({ 'riskAssessment.lastAssessmentDate': -1 })
    .select('name email riskAssessment.level riskAssessment.crisisInterventions riskAssessment.lastAssessmentDate statistics.lastActiveDate');

    res.json({
      success: true,
      count: users.length,
      users
    });

  } catch (error) {
    console.error('Error getting high-risk users:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve high-risk users'
    });
  }
};

/**
 * Export analytics report
 * GET /api/analytics/export?startDate=2024-01-01&endDate=2024-12-31&format=json
 */
const exportAnalyticsReport = async (req, res) => {
  try {
    const { startDate, endDate, format = 'json' } = req.query;

    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    // Get comprehensive data
    const dashboardData = await analyticsService.getDashboardData(start, end);
    const intentTrends = await analyticsService.getIntentTrends(30);

    const report = {
      generatedAt: new Date(),
      period: { startDate: start, endDate: end },
      summary: dashboardData.dashboard,
      trends: intentTrends.trends,
      metadata: {
        generatedBy: 'Mental Wellness Analytics System',
        version: '1.0.0'
      }
    };

    if (format === 'json') {
      res.json({
        success: true,
        report
      });
    } else {
      // For future: CSV, PDF export
      res.status(400).json({
        success: false,
        error: 'Only JSON format is currently supported'
      });
    }

  } catch (error) {
    console.error('Error exporting analytics report:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to export report'
    });
  }
};

/**
 * Get real-time statistics (for dashboard)
 * GET /api/analytics/realtime
 */
const getRealtimeStats = async (req, res) => {
  try {
    const Conversation = require('../models/Conversation');
    const Booking = require('../models/Booking');
    const User = require('../models/User');

    const now = new Date();
    const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const [
      activeConversations,
      conversationsLast24h,
      crisisLast24h,
      bookingsToday,
      activeUsers
    ] = await Promise.all([
      Conversation.countDocuments({ status: 'active', isActive: true }),
      Conversation.countDocuments({ createdAt: { $gte: last24Hours } }),
      Conversation.countDocuments({ 
        crisisDetected: true, 
        createdAt: { $gte: last24Hours } 
      }),
      Booking.countDocuments({ 
        createdAt: { $gte: new Date(now.setHours(0, 0, 0, 0)) } 
      }),
      User.countDocuments({ 
        'statistics.lastActiveDate': { $gte: last24Hours } 
      })
    ]);

    res.json({
      success: true,
      timestamp: new Date(),
      stats: {
        activeConversations,
        conversationsLast24h,
        crisisLast24h,
        bookingsToday,
        activeUsersLast24h: activeUsers
      }
    });

  } catch (error) {
    console.error('Error getting realtime stats:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve realtime statistics'
    });
  }
};

module.exports = {
  getConversationStats,
  getIntentTrends,
  getCrisisAnalytics,
  getBookingAnalytics,
  getUserEngagement,
  getDashboardData,
  getActiveConversations,
  getConversationsNeedingReview,
  getHighRiskUsers,
  exportAnalyticsReport,
  getRealtimeStats
};
