const { analyzeSentiment, analyzeEmotionalState, analyzeMessage } = require('./sentimentAnalyzer');

/**
 * Enhanced NLP Service
 * Combines intent detection with sentiment analysis for better understanding
 */

/**
 * Advanced intent detection with context awareness
 * @param {string} message - User message
 * @param {string} studentName - Student's name
 * @param {Object} conversationHistory - Previous messages for context
 * @returns {Object} Intent detection result
 */
const detectIntent = (message, studentName = '', conversationHistory = []) => {
  try {
    const lowerMessage = message.toLowerCase().trim();

    // PRIORITY 1: CRISIS/EMERGENCY - Check FIRST! 🚨
    const crisisKeywords = [
      'crisis', 'emergency', 'suicide', 'suicidal',
      'harm myself', 'hurt myself', 'kill myself',
      'end it all', 'want to die', 'better off dead',
      'no point living', 'can\'t go on', 'give up on life',
      'urgent help', 'need help now'
    ];

    for (const keyword of crisisKeywords) {
      if (lowerMessage.includes(keyword)) {
        return {
          intent: 'FIRST_AID_SUPPORT',
          confidence: 0.98,
          matchedKeyword: keyword,
          urgency: 'critical',
          requiresImmediate: true
        };
      }
    }

    // PRIORITY 2: BOOKING APPOINTMENT
    const bookingKeywords = [
      'book', 'appointment', 'schedule', 'counselor',
      'therapist', 'meeting', 'session', 'talk to someone',
      'see someone', 'make appointment', 'need appointment'
    ];

    for (const keyword of bookingKeywords) {
      if (lowerMessage.includes(keyword)) {
        return {
          intent: 'BOOK_APPOINTMENT',
          confidence: 0.90,
          matchedKeyword: keyword,
          urgency: 'medium'
        };
      }
    }

    // PRIORITY 3: ANXIETY
    const anxietyKeywords = [
      'anxious', 'anxiety', 'worried', 'nervous',
      'panic', 'panic attack', 'stress', 'stressed',
      'overwhelmed', 'can\'t breathe', 'heart racing',
      'fear', 'afraid', 'scared'
    ];

    for (const keyword of anxietyKeywords) {
      if (lowerMessage.includes(keyword)) {
        return {
          intent: 'FEELING_ANXIOUS',
          confidence: 0.88,
          matchedKeyword: keyword,
          urgency: 'medium'
        };
      }
    }

    // PRIORITY 4: DEPRESSION/SADNESS
    const depressionKeywords = [
      'depressed', 'depression', 'sad', 'sadness',
      'down', 'feeling down', 'unhappy', 'lonely',
      'alone', 'isolated', 'hopeless', 'empty',
      'numb', 'worthless', 'no energy', 'can\'t sleep',
      'crying', 'tears'
    ];

    for (const keyword of depressionKeywords) {
      if (lowerMessage.includes(keyword)) {
        return {
          intent: 'FEELING_SAD',
          confidence: 0.88,
          matchedKeyword: keyword,
          urgency: 'medium'
        };
      }
    }

    // PRIORITY 5: ACADEMIC STRESS
    const academicKeywords = [
      'exam', 'test', 'assignment', 'deadline',
      'study', 'grade', 'fail', 'failing',
      'academic pressure', 'coursework', 'professor',
      'school work', 'college stress'
    ];

    for (const keyword of academicKeywords) {
      if (lowerMessage.includes(keyword)) {
        return {
          intent: 'ACADEMIC_STRESS',
          confidence: 0.85,
          matchedKeyword: keyword,
          urgency: 'low'
        };
      }
    }

    // PRIORITY 6: RELATIONSHIP ISSUES
    const relationshipKeywords = [
      'relationship', 'boyfriend', 'girlfriend',
      'partner', 'breakup', 'broke up', 'family',
      'parents', 'friends', 'friendship', 'argument',
      'fight', 'conflict'
    ];

    for (const keyword of relationshipKeywords) {
      if (lowerMessage.includes(keyword)) {
        return {
          intent: 'RELATIONSHIP_ISSUES',
          confidence: 0.82,
          matchedKeyword: keyword,
          urgency: 'low'
        };
      }
    }

    // PRIORITY 7: SLEEP ISSUES
    const sleepKeywords = [
      'sleep', 'insomnia', 'can\'t sleep',
      'tired', 'exhausted', 'fatigue',
      'sleep problems', 'nightmares'
    ];

    for (const keyword of sleepKeywords) {
      if (lowerMessage.includes(keyword)) {
        return {
          intent: 'SLEEP_ISSUES',
          confidence: 0.80,
          matchedKeyword: keyword,
          urgency: 'low'
        };
      }
    }

    // PRIORITY 8: PEER SUPPORT
    const peerKeywords = [
      'peer support', 'support group', 'group',
      'meet people', 'community', 'talk to others',
      'group therapy', 'peer counseling'
    ];

    for (const keyword of peerKeywords) {
      if (lowerMessage.includes(keyword)) {
        return {
          intent: 'PEER_SUPPORT',
          confidence: 0.82,
          matchedKeyword: keyword,
          urgency: 'low'
        };
      }
    }

    // PRIORITY 9: RELAXATION/COPING
    const relaxationKeywords = [
      'relax', 'relaxation', 'calm', 'calm down',
      'meditation', 'breathing', 'breathing exercise',
      'coping', 'coping strategies', 'techniques',
      'mindfulness', 'exercise', 'yoga'
    ];

    for (const keyword of relaxationKeywords) {
      if (lowerMessage.includes(keyword)) {
        return {
          intent: 'RESOURCE_RELAXATION',
          confidence: 0.85,
          matchedKeyword: keyword,
          urgency: 'low'
        };
      }
    }

    // PRIORITY 10: POSITIVE/HAPPY
    const happyKeywords = [
      'happy', 'happiness', 'good', 'great',
      'wonderful', 'amazing', 'better', 'feeling better',
      'improved', 'excited', 'joyful', 'grateful',
      'thankful', 'positive'
    ];

    for (const keyword of happyKeywords) {
      if (lowerMessage.includes(keyword)) {
        return {
          intent: 'FEELING_HAPPY',
          confidence: 0.85,
          matchedKeyword: keyword,
          urgency: 'low'
        };
      }
    }

    // PRIORITY 11: FEEDBACK
    const feedbackKeywords = [
      'thank you', 'thanks', 'helpful', 'appreciate',
      'feedback', 'helped me', 'useful'
    ];

    for (const keyword of feedbackKeywords) {
      if (lowerMessage.includes(keyword)) {
        return {
          intent: 'FEEDBACK',
          confidence: 0.80,
          matchedKeyword: keyword,
          urgency: 'low'
        };
      }
    }

    // PRIORITY 12: GREETING (Check LAST!)
    const greetingKeywords = [
      'hello', 'hi', 'hey', 'good morning',
      'good afternoon', 'good evening', 'greetings',
      'what\'s up', 'howdy'
    ];

    for (const keyword of greetingKeywords) {
      if (lowerMessage.includes(keyword)) {
        return {
          intent: 'GREETING',
          confidence: 0.85,
          matchedKeyword: keyword,
          urgency: 'low'
        };
      }
    }

    // DEFAULT: UNKNOWN
    return {
      intent: 'UNKNOWN',
      confidence: 0.5,
      matchedKeyword: null,
      urgency: 'low',
      suggestion: 'Could you tell me more about what you\'re experiencing?'
    };

  } catch (error) {
    console.error('Error in intent detection:', error);
    return {
      intent: 'UNKNOWN',
      confidence: 0.3,
      matchedKeyword: null,
      urgency: 'low',
      error: error.message
    };
  }
};

/**
 * Process user message with full NLP analysis
 * @param {string} message - User message
 * @param {string} studentName - Student's name
 * @param {Object} context - Conversation context
 * @returns {Object} Complete NLP analysis
 */
const processMessage = (message, studentName = '', context = {}) => {
  try {
    // Get intent
    const intentResult = detectIntent(message, studentName, context.history || []);

    // Get sentiment analysis
    const sentimentResult = analyzeSentiment(message);

    // Get emotional state
    const emotionalState = analyzeEmotionalState(message);

    // Determine final urgency (highest from intent or sentiment)
    const urgencyLevels = { low: 1, medium: 2, high: 3, critical: 4 };
    const intentUrgency = intentResult.urgency || 'low';
    const sentimentUrgency = getSentimentUrgency(sentimentResult);

    const finalUrgency = urgencyLevels[sentimentUrgency] > urgencyLevels[intentUrgency]
      ? sentimentUrgency
      : intentUrgency;

    // Combine results
    return {
      intent: intentResult.intent,
      confidence: intentResult.confidence,
      matchedKeyword: intentResult.matchedKeyword,
      urgency: finalUrgency,
      sentiment: {
        score: sentimentResult.score,
        comparative: sentimentResult.comparative,
        label: sentimentResult.label,
        crisisDetected: sentimentResult.crisisDetected
      },
      emotionalState: {
        primary: emotionalState.primaryEmotion,
        intensity: emotionalState.emotionalIntensity,
        needsSupport: emotionalState.needsSupport,
        emotions: emotionalState.emotions
      },
      requiresImmediate: finalUrgency === 'critical' || finalUrgency === 'high',
      recommendedAction: getRecommendedAction(intentResult, sentimentResult, emotionalState),
      timestamp: new Date()
    };

  } catch (error) {
    console.error('Error processing message:', error);
    return {
      intent: 'UNKNOWN',
      confidence: 0.3,
      urgency: 'medium',
      sentiment: { label: 'neutral', score: 0 },
      emotionalState: { primary: 'neutral' },
      requiresImmediate: false,
      error: error.message
    };
  }
};

/**
 * Get urgency level from sentiment
 */
const getSentimentUrgency = (sentimentResult) => {
  if (sentimentResult.crisisDetected) {
    return 'critical';
  }

  if (sentimentResult.label === 'very_negative') {
    return 'high';
  }

  if (sentimentResult.label === 'negative') {
    return 'medium';
  }

  return 'low';
};

/**
 * Get recommended action based on analysis
 */
const getRecommendedAction = (intent, sentiment, emotionalState) => {
  if (intent.intent === 'FIRST_AID_SUPPORT' || sentiment.crisisDetected) {
    return 'SHOW_CRISIS_OPTIONS';
  }

  if (intent.intent === 'BOOK_APPOINTMENT') {
    return 'SHOW_BOOKING_FORM';
  }

  if (emotionalState.needsSupport) {
    return 'PROVIDE_RESOURCES';
  }

  if (intent.intent === 'FEELING_ANXIOUS') {
    return 'SUGGEST_RELAXATION';
  }

  if (intent.intent === 'FEELING_SAD') {
    return 'OFFER_SUPPORT';
  }

  if (intent.intent === 'PEER_SUPPORT') {
    return 'SHOW_SUPPORT_GROUPS';
  }

  if (intent.intent === 'RESOURCE_RELAXATION') {
    return 'SHOW_RELAXATION_RESOURCES';
  }

  return 'CONTINUE_CONVERSATION';
};

/**
 * Extract key topics from message
 */
const extractTopics = (message) => {
  const lowerMessage = message.toLowerCase();
  const topics = [];

  const topicMap = {
    anxiety: ['anxious', 'anxiety', 'worried', 'panic', 'nervous'],
    depression: ['depressed', 'depression', 'sad', 'hopeless', 'empty'],
    stress: ['stress', 'stressed', 'overwhelmed', 'pressure'],
    sleep: ['sleep', 'insomnia', 'tired', 'exhausted'],
    relationships: ['relationship', 'boyfriend', 'girlfriend', 'family', 'friends'],
    academic: ['exam', 'test', 'assignment', 'grade', 'study'],
    crisis: ['crisis', 'suicide', 'harm', 'emergency']
  };

  Object.keys(topicMap).forEach(topic => {
    if (topicMap[topic].some(keyword => lowerMessage.includes(keyword))) {
      topics.push(topic);
    }
  });

  return topics;
};

module.exports = {
  detectIntent,
  processMessage,
  extractTopics,
  getSentimentUrgency,
  getRecommendedAction
};