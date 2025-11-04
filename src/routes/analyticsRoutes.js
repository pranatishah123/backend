const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');

/**
 * Analytics Routes
 * Base path: /api/analytics
 */

// Get comprehensive dashboard data
router.get('/dashboard', analyticsController.getDashboardData);

// Get real-time statistics
router.get('/realtime', analyticsController.getRealtimeStats);

// Get conversation statistics
router.get('/conversations', analyticsController.getConversationStats);

// Get intent trends
router.get('/trends/intents', analyticsController.getIntentTrends);

// Get crisis analytics
router.get('/crisis', analyticsController.getCrisisAnalytics);

// Get booking analytics
router.get('/bookings', analyticsController.getBookingAnalytics);

// Get user engagement metrics
router.get('/engagement', analyticsController.getUserEngagement);

// Get active conversations
router.get('/active-conversations', analyticsController.getActiveConversations);

// Get conversations needing review
router.get('/review-needed', analyticsController.getConversationsNeedingReview);

// Get high-risk users
router.get('/high-risk-users', analyticsController.getHighRiskUsers);

// Export analytics report
router.get('/export', analyticsController.exportAnalyticsReport);

module.exports = router;
