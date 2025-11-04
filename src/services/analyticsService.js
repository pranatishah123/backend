const Conversation = require('../models/Conversation');
const Booking = require('../models/Booking');
const User = require('../models/User');

/**
 * Analytics Service
 * Tracks and analyzes chatbot usage, patterns, and outcomes
 */

/**
 * Log a conversation interaction
 * @param {string} sessionId - Unique session identifier
 * @param {Object} messageData - Message data to log
 * @returns {Object} Updated conversation
 */
const logConversation = async (sessionId, messageData) => {
  try {
    const {
      sender,
      message,
      intent,
      confidence,
      sentiment,
      action,
      studentName,
      studentEmail
    } = messageData;

    // Find or create conversation
    let conversation = await Conversation.findOne({ sessionId, status: 'active' });

    if (!conversation) {
      conversation = new Conversation({
        sessionId,
        studentName: studentName || 'Anonymous',
        studentEmail: studentEmail || null,
        status: 'active',
        messages: []
      });
    }

    // Add message to conversation
    await conversation.addMessage({
      sender,
      message,
      intent,
      confidence,
      sentiment,
      action,
      timestamp: new Date()
    });

    return {
      success: true,
      conversation
    };

  } catch (error) {
    console.error('Error logging conversation:', error);
    throw new Error('Failed to log conversation');
  }
};

/**
 * End a conversation session
 * @param {string} sessionId - Session identifier
 * @param {string} outcome - Conversation outcome
 * @returns {Object} Ended conversation
 */
const endConversation = async (sessionId, outcome = 'completed') => {
  try {
    const conversation = await Conversation.findOne({ sessionId, status: 'active' });

    if (!conversation) {
      throw new Error('Conversation not found');
    }

    // Calculate average sentiment
    conversation.calculateAverageSentiment();

    // End conversation
    await conversation.endConversation(outcome);

    return {
      success: true,
      conversation,
      message: 'Conversation ended successfully'
    };

  } catch (error) {
    console.error('Error ending conversation:', error);
    throw error;
  }
};

/**
 * Get conversation statistics for a time period
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Object} Statistics
 */
const getConversationStats = async (startDate, endDate) => {
  try {
    const query = {};

    if (startDate && endDate) {
      query.createdAt = { $gte: startDate, $lte: endDate };
    }

    // Total conversations
    const totalConversations = await Conversation.countDocuments(query);

    // Conversations by status
    const byStatus = await Conversation.aggregate([
      { $match: query },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Conversations by primary intent
    const byIntent = await Conversation.aggregate([
      { $match: { ...query, primaryIntent: { $exists: true, $ne: null } } },
      { $group: { _id: '$primaryIntent', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Crisis conversations
    const crisisCount = await Conversation.countDocuments({
      ...query,
      crisisDetected: true
    });

    // Average messages per conversation
    const avgMessages = await Conversation.aggregate([
      { $match: query },
      { $group: { _id: null, avgMessages: { $avg: '$totalMessages' } } }
    ]);

    // Sentiment distribution
    const sentimentDistribution = await Conversation.aggregate([
      { $match: { ...query, overallSentiment: { $exists: true } } },
      { $group: { _id: '$overallSentiment', count: { $sum: 1 } } }
    ]);

    // Conversations by outcome
    const byOutcome = await Conversation.aggregate([
      { $match: { ...query, outcome: { $exists: true } } },
      { $group: { _id: '$outcome', count: { $sum: 1 } } }
    ]);

    return {
      success: true,
      period: { startDate, endDate },
      statistics: {
        totalConversations,
        crisisConversations: crisisCount,
        averageMessagesPerConversation: avgMessages[0]?.avgMessages || 0,
        byStatus,
        byIntent,
        sentimentDistribution,
        byOutcome
      }
    };

  } catch (error) {
    console.error('Error getting conversation stats:', error);
    throw new Error('Failed to retrieve conversation statistics');
  }
};

/**
 * Get intent trends over time
 * @param {number} days - Number of days to analyze
 * @returns {Object} Intent trends
 */
const getIntentTrends = async (days = 30) => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const trends = await Conversation.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          primaryIntent: { $exists: true, $ne: null }
        }
      },
      {
        $group: {
          _id: {
            intent: '$primaryIntent',
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.date': 1 }
      }
    ]);

    return {
      success: true,
      period: `Last ${days} days`,
      trends
    };

  } catch (error) {
    console.error('Error getting intent trends:', error);
    throw new Error('Failed to retrieve intent trends');
  }
};

/**
 * Get crisis analytics
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Object} Crisis analytics
 */
const getCrisisAnalytics = async (startDate, endDate) => {
  try {
    const query = { crisisDetected: true };

    if (startDate && endDate) {
      query.createdAt = { $gte: startDate, $lte: endDate };
    }

    const crisisConversations = await Conversation.find(query)
      .select('studentEmail studentName crisisMessages createdAt outcome')
      .sort({ createdAt: -1 });

    const totalCrisis = crisisConversations.length;

    // Crisis by outcome
    const crisisByOutcome = await Conversation.aggregate([
      { $match: query },
      { $group: { _id: '$outcome', count: { $sum: 1 } } }
    ]);

    // Crisis by hour of day
    const crisisByHour = await Conversation.aggregate([
      { $match: query },
      {
        $group: {
          _id: { $hour: '$createdAt' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    return {
      success: true,
      period: { startDate, endDate },
      analytics: {
        totalCrisisConversations: totalCrisis,
        crisisByOutcome,
        crisisByHour,
        recentCrisis: crisisConversations.slice(0, 10)
      }
    };

  } catch (error) {
    console.error('Error getting crisis analytics:', error);
    throw new Error('Failed to retrieve crisis analytics');
  }
};

/**
 * Get booking analytics
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Object} Booking analytics
 */
const getBookingAnalytics = async (startDate, endDate) => {
  try {
    const query = {};

    if (startDate && endDate) {
      query.createdAt = { $gte: startDate, $lte: endDate };
    }

    const totalBookings = await Booking.countDocuments(query);

    // Bookings by status
    const byStatus = await Booking.aggregate([
      { $match: query },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Bookings by urgency
    const byUrgency = await Booking.aggregate([
      { $match: query },
      { $group: { _id: '$urgency', count: { $sum: 1 } } }
    ]);

    // Bookings by counselor type
    const byCounselorType = await Booking.aggregate([
      { $match: query },
      { $group: { _id: '$counselorType', count: { $sum: 1 } } }
    ]);

    // Cancellation rate
    const cancelledBookings = await Booking.countDocuments({
      ...query,
      status: 'cancelled'
    });
    const cancellationRate = totalBookings > 0
      ? ((cancelledBookings / totalBookings) * 100).toFixed(2)
      : 0;

    // Completion rate
    const completedBookings = await Booking.countDocuments({
      ...query,
      status: 'completed'
    });
    const completionRate = totalBookings > 0
      ? ((completedBookings / totalBookings) * 100).toFixed(2)
      : 0;

    return {
      success: true,
      period: { startDate, endDate },
      analytics: {
        totalBookings,
        cancelledBookings,
        completedBookings,
        cancellationRate: `${cancellationRate}%`,
        completionRate: `${completionRate}%`,
        byStatus,
        byUrgency,
        byCounselorType
      }
    };

  } catch (error) {
    console.error('Error getting booking analytics:', error);
    throw new Error('Failed to retrieve booking analytics');
  }
};

/**
 * Get user engagement metrics
 * @param {number} days - Number of days to analyze
 * @returns {Object} Engagement metrics
 */
const getUserEngagement = async (days = 30) => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Active users
    const activeUsers = await User.countDocuments({
      'statistics.lastActiveDate': { $gte: startDate }
    });

    // New users
    const newUsers = await User.countDocuments({
      createdAt: { $gte: startDate }
    });

    // Users by risk level
    const usersByRisk = await User.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$riskAssessment.level', count: { $sum: 1 } } }
    ]);

    // Average conversations per user
    const avgConversations = await User.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, avg: { $avg: '$statistics.totalConversations' } } }
    ]);

    // Average bookings per user
    const avgBookings = await User.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, avg: { $avg: '$statistics.totalBookings' } } }
    ]);

    return {
      success: true,
      period: `Last ${days} days`,
      engagement: {
        activeUsers,
        newUsers,
        usersByRisk,
        averageConversationsPerUser: avgConversations[0]?.avg || 0,
        averageBookingsPerUser: avgBookings[0]?.avg || 0
      }
    };

  } catch (error) {
    console.error('Error getting user engagement:', error);
    throw new Error('Failed to retrieve user engagement metrics');
  }
};

/**
 * Get comprehensive dashboard data
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Object} Dashboard data
 */
const getDashboardData = async (startDate, endDate) => {
  try {
    const [
      conversationStats,
      crisisAnalytics,
      bookingAnalytics,
      userEngagement
    ] = await Promise.all([
      getConversationStats(startDate, endDate),
      getCrisisAnalytics(startDate, endDate),
      getBookingAnalytics(startDate, endDate),
      getUserEngagement(30)
    ]);

    return {
      success: true,
      period: { startDate, endDate },
      dashboard: {
        conversations: conversationStats.statistics,
        crisis: crisisAnalytics.analytics,
        bookings: bookingAnalytics.analytics,
        engagement: userEngagement.engagement
      }
    };

  } catch (error) {
    console.error('Error getting dashboard data:', error);
    throw new Error('Failed to retrieve dashboard data');
  }
};

/**
 * Track resource usage
 * @param {string} resourceId - Resource ID
 * @param {string} sessionId - Session ID
 * @returns {Object} Success status
 */
const trackResourceUsage = async (resourceId, sessionId) => {
  try {
    // This will be implemented when we integrate with resource tracking
    return {
      success: true,
      message: 'Resource usage tracked'
    };
  } catch (error) {
    console.error('Error tracking resource usage:', error);
    throw new Error('Failed to track resource usage');
  }
};

module.exports = {
  logConversation,
  endConversation,
  getConversationStats,
  getIntentTrends,
  getCrisisAnalytics,
  getBookingAnalytics,
  getUserEngagement,
  getDashboardData,
  trackResourceUsage
};
