const Conversation = require('../models/Conversation');
const User = require('../models/User');
const { v4: uuidv4 } = require('uuid');

// Import services with error handling
let processMessage, generateResponse, getResourcesForIntent, logConversation;

try {
  const nlpService = require('../services/nlpService');
  processMessage = nlpService.processMessage;
} catch (error) {
  console.error('Warning: nlpService not found, using fallback');
  processMessage = (message, name) => ({
    intent: 'GENERAL',
    confidence: 0.5,
    sentiment: 'neutral',
    urgency: 'normal',
    emotionalState: 'neutral'
  });
}

try {
  const responseGenerator = require('../services/responseGenerator');
  generateResponse = responseGenerator.generateResponse;
} catch (error) {
  console.error('Warning: responseGenerator not found, using fallback');
  generateResponse = (analysis, name) => ({
    message: `Hi ${name}, I'm here to help you. How are you feeling today?`,
    action: 'continue',
    followUpSuggestions: [],
    tone: 'supportive'
  });
}

try {
  const resourceService = require('../services/resourceService');
  getResourcesForIntent = resourceService.getResourcesForIntent;
} catch (error) {
  console.error('Warning: resourceService not found, using fallback');
  getResourcesForIntent = async () => ({ resources: [] });
}

try {
  const analyticsService = require('../services/analyticsService');
  logConversation = analyticsService.logConversation;
} catch (error) {
  console.error('Warning: analyticsService not found, using fallback');
  logConversation = async () => {};
}

/**
 * Chat Controller
 * Handles all chatbot conversation endpoints
 */

/**
 * Process a chat message
 * POST /api/chat/message
 */
const handleChatMessage = async (req, res) => {
  try {
    const { message, studentName, studentEmail, sessionId } = req.body;

    // Validate input
    if (!message || !studentName) {
      return res.status(400).json({
        success: false,
        error: 'Message and student name are required'
      });
    }

    // Generate or use existing session ID
    const currentSessionId = sessionId || uuidv4();

    // Process message with NLP
    const analysis = processMessage(message, studentName);

    // Generate appropriate response
    const response = generateResponse(analysis, studentName);

    // Get relevant resources based on intent
    let resources = [];
    if (analysis.intent !== 'GREETING' && analysis.intent !== 'UNKNOWN') {
      try {
        const resourceResult = await getResourcesForIntent(analysis.intent);
        resources = resourceResult.resources || [];
      } catch (error) {
        console.error('Error getting resources:', error);
        resources = [];
      }
    }

    // Log user message
    try {
      await logConversation(currentSessionId, {
        sender: 'user',
        message,
        intent: analysis.intent,
        confidence: analysis.confidence,
        sentiment: analysis.sentiment,
        studentName,
        studentEmail
      });
    } catch (error) {
      console.error('Error logging user message:', error);
    }

    // Log bot response
    try {
      await logConversation(currentSessionId, {
        sender: 'bot',
        message: response.message,
        intent: analysis.intent,
        action: response.action,
        sentiment: null,
        studentName,
        studentEmail
      });
    } catch (error) {
      console.error('Error logging bot response:', error);
    }

    // Update user statistics if email provided
    if (studentEmail) {
      try {
        const user = await User.findOne({ email: studentEmail });
        if (user) {
          await user.incrementConversations();

          // Check for crisis and update risk level
          if (analysis.urgency === 'critical') {
            await user.recordCrisisIntervention();
          }
        }
      } catch (error) {
        console.error('Error updating user stats:', error);
      }
    }

    // Send response
    res.json({
      success: true,
      sessionId: currentSessionId,
      userMessage: message,
      intent: analysis.intent,
      confidence: analysis.confidence,
      urgency: analysis.urgency,
      sentiment: analysis.sentiment,
      emotionalState: analysis.emotionalState,
      reply: response.message,
      action: response.action,
      resources: resources.slice(0, 3), // Top 3 resources
      followUpSuggestions: response.followUpSuggestions,
      tone: response.tone,
      crisisResources: response.crisisResources || null,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Error handling chat message:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process message',
      message: 'I apologize, but I encountered an error. Please try again or contact support if the issue persists.'
    });
  }
};

/**
 * Start a new conversation session
 * POST /api/chat/start
 */
const startConversation = async (req, res) => {
  try {
    const { studentName, studentEmail } = req.body;

    if (!studentName) {
      return res.status(400).json({
        success: false,
        error: 'Student name is required'
      });
    }

    // Generate new session ID
    const sessionId = uuidv4();

    // Create new conversation
    const conversation = new Conversation({
      sessionId,
      studentName,
      studentEmail: studentEmail || null,
      status: 'active'
    });

    await conversation.save();

    // Update user if exists
    if (studentEmail) {
      let user = await User.findOne({ email: studentEmail });
      
      if (!user) {
        // Create new user profile
        user = new User({
          name: studentName,
          email: studentEmail,
          isActive: true
        });
        await user.save();
      }

      user.lastSessionId = sessionId;
      await user.updateLastActive();
    }

    res.json({
      success: true,
      sessionId,
      message: `Welcome ${studentName}! How can I support you today?`,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Error starting conversation:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to start conversation'
    });
  }
};

/**
 * End a conversation session
 * POST /api/chat/end
 */
const endConversation = async (req, res) => {
  try {
    const { sessionId, outcome, feedback } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        error: 'Session ID is required'
      });
    }

    const conversation = await Conversation.findOne({ sessionId, status: 'active' });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: 'Active conversation not found'
      });
    }

    // Calculate average sentiment
    conversation.calculateAverageSentiment();

    // End conversation
    await conversation.endConversation(outcome || 'completed');

    // Add user feedback if provided
    if (feedback) {
      conversation.userFeedback = feedback.comment;
      conversation.userRating = feedback.rating;
      await conversation.save();
    }

    res.json({
      success: true,
      message: 'Conversation ended successfully',
      summary: {
        duration: conversation.durationMinutes,
        totalMessages: conversation.totalMessages,
        primaryIntent: conversation.primaryIntent,
        overallSentiment: conversation.overallSentiment
      }
    });

  } catch (error) {
    console.error('Error ending conversation:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to end conversation'
    });
  }
};

/**
 * Get conversation history
 * GET /api/chat/history/:sessionId
 */
const getConversationHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const conversation = await Conversation.findOne({ sessionId });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: 'Conversation not found'
      });
    }

    res.json({
      success: true,
      conversation: {
        sessionId: conversation.sessionId,
        studentName: conversation.studentName,
        startTime: conversation.startTime,
        endTime: conversation.endTime,
        duration: conversation.durationMinutes,
        messages: conversation.messages,
        primaryIntent: conversation.primaryIntent,
        overallSentiment: conversation.overallSentiment,
        crisisDetected: conversation.crisisDetected,
        outcome: conversation.outcome
      }
    });

  } catch (error) {
    console.error('Error getting conversation history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve conversation history'
    });
  }
};

/**
 * Get student's conversation history
 * GET /api/chat/student-history/:email
 */
const getStudentHistory = async (req, res) => {
  try {
    const { email } = req.params;
    const { limit = 10 } = req.query;

    const conversations = await Conversation.find({ studentEmail: email })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .select('-messages'); // Exclude full messages for performance

    res.json({
      success: true,
      email,
      conversations,
      count: conversations.length
    });

  } catch (error) {
    console.error('Error getting student history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve student history'
    });
  }
};

module.exports = {
  handleChatMessage,
  startConversation,
  endConversation,
  getConversationHistory,
  getStudentHistory
};