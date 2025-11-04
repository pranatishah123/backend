const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

/**
 * Chat Routes
 * Base path: /api/chat
 */

// Start a new conversation
router.post('/start', chatController.startConversation);

// Send a message
router.post('/message', chatController.handleChatMessage);

// End a conversation
router.post('/end', chatController.endConversation);

// Get conversation history
router.get('/history/:sessionId', chatController.getConversationHistory);

// Get student's conversation history
router.get('/student-history/:email', chatController.getStudentHistory);

module.exports = router;