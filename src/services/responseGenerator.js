/**
 * Response Generator Service
 * Generates contextual, empathetic responses based on intent and sentiment
 */

/**
 * Generate response based on intent and analysis
 * @param {Object} analysis - NLP analysis result
 * @param {string} studentName - Student's name
 * @returns {Object} Response object with message and metadata
 */
const generateResponse = (analysis, studentName = 'there') => {
  try {
    const { intent, sentiment, emotionalState, urgency } = analysis;

    let response = {
      message: '',
      action: null,
      resources: [],
      followUpSuggestions: [],
      tone: 'empathetic',
      urgency: urgency
    };

    // Route to appropriate response generator
    switch (intent) {
      case 'FIRST_AID_SUPPORT':
        response = generateCrisisResponse(studentName, analysis);
        break;

      case 'BOOK_APPOINTMENT':
        response = generateBookingResponse(studentName, analysis);
        break;

      case 'FEELING_ANXIOUS':
        response = generateAnxietyResponse(studentName, analysis);
        break;

      case 'FEELING_SAD':
        response = generateSadnessResponse(studentName, analysis);
        break;

      case 'FEELING_HAPPY':
        response = generateHappyResponse(studentName, analysis);
        break;

      case 'ACADEMIC_STRESS':
        response = generateAcademicStressResponse(studentName, analysis);
        break;

      case 'RELATIONSHIP_ISSUES':
        response = generateRelationshipResponse(studentName, analysis);
        break;

      case 'SLEEP_ISSUES':
        response = generateSleepResponse(studentName, analysis);
        break;

      case 'PEER_SUPPORT':
        response = generatePeerSupportResponse(studentName, analysis);
        break;

      case 'RESOURCE_RELAXATION':
        response = generateRelaxationResponse(studentName, analysis);
        break;

      case 'FEEDBACK':
        response = generateFeedbackResponse(studentName, analysis);
        break;

      case 'GREETING':
        response = generateGreetingResponse(studentName, analysis);
        break;

      case 'UNKNOWN':
      default:
        response = generateDefaultResponse(studentName, analysis);
        break;
    }

    return response;

  } catch (error) {
    console.error('Error generating response:', error);
    return {
      message: `Hello ${studentName}, I'm here to support you. Could you tell me more about what's on your mind?`,
      action: 'CONTINUE_CONVERSATION',
      resources: [],
      followUpSuggestions: ['Tell me more', 'I need help'],
      tone: 'empathetic',
      urgency: 'low'
    };
  }
};

/**
 * Generate crisis response
 */
const generateCrisisResponse = (studentName, analysis) => {
  return {
    message: `${studentName}, I'm very concerned about what you've shared. Your safety is the top priority right now. Please know that you don't have to face this alone - there are people who want to help you right away.\n\n` +
      `If you're in immediate danger, please:\n` +
      `• Call 911 or go to your nearest emergency room\n` +
      `• Call the National Suicide Prevention Lifeline: 988\n` +
      `• Text "HELLO" to Crisis Text Line: 741741\n` +
      `• Visit our Campus Counseling Center (24/7 walk-ins available)\n\n` +
      `Would you like me to help you connect with a crisis counselor right now?`,
    action: 'SHOW_CRISIS_OPTIONS',
    urgency: 'critical',
    tone: 'urgent-compassionate',
    resources: ['crisis-hotline', 'emergency-services'],
    followUpSuggestions: [
      'Connect me with a counselor',
      'Tell me more about crisis resources',
      'I need immediate help'
    ],
    crisisResources: {
      'National Suicide Prevention Lifeline': '988',
      'Crisis Text Line': 'Text HELLO to 741741',
      'Emergency Services': '911',
      'Campus Counseling 24/7': 'Walk-ins available'
    }
  };
};

/**
 * Generate booking response
 */
const generateBookingResponse = (studentName, analysis) => {
  const urgencyLevel = analysis.urgency;
  let message = '';

  if (urgencyLevel === 'critical' || urgencyLevel === 'high') {
    message = `${studentName}, I can help you schedule an appointment right away. Given what you're experiencing, I'd recommend booking an urgent session.\n\n` +
      `We have same-day and next-day appointments available. Would you like to:\n` +
      `1. Book an urgent appointment (within 24 hours)\n` +
      `2. Book a regular appointment\n` +
      `3. Speak with a crisis counselor now`;
  } else {
    message = `Hi ${studentName}! I'd be happy to help you schedule an appointment with a counselor.\n\n` +
      `Our counselors specialize in:\n` +
      `• General mental wellness\n` +
      `• Anxiety and stress management\n` +
      `• Academic support\n` +
      `• Relationship concerns\n\n` +
      `Would you like to book an appointment?`;
  }

  return {
    message,
    action: 'SHOW_BOOKING_FORM',
    urgency: urgencyLevel,
    tone: 'helpful',
    resources: ['counseling-service'],
    followUpSuggestions: [
      'Yes, book an appointment',
      'Show available times',
      'Tell me more about counseling'
    ]
  };
};

/**
 * Generate anxiety response
 */
const generateAnxietyResponse = (studentName, analysis) => {
  const intensity = analysis.emotionalState.intensity;
  let message = '';

  if (intensity >= 2) {
    message = `${studentName}, I hear that you're feeling anxious, and that must be really difficult right now. Anxiety can feel overwhelming, but there are things we can do together to help you feel better.\n\n` +
      `Would you like to:\n` +
      `• Try a quick breathing exercise (5 minutes)\n` +
      `• Learn some grounding techniques\n` +
      `• Talk to a counselor\n` +
      `• Explore relaxation resources`;
  } else {
    message = `Hi ${studentName}, I understand you're experiencing some anxiety. It's completely normal to feel this way sometimes.\n\n` +
      `I have some resources that might help:\n` +
      `• Breathing exercises and meditation\n` +
      `• Tips for managing stress\n` +
      `• Relaxation techniques\n\n` +
      `Would any of these be helpful?`;
  }

  return {
    message,
    action: 'SUGGEST_RELAXATION',
    urgency: intensity >= 2 ? 'medium' : 'low',
    tone: 'calm-supportive',
    resources: ['breathing-exercise', 'meditation', 'relaxation'],
    followUpSuggestions: [
      'Try breathing exercise',
      'Show relaxation techniques',
      'Book a counseling session',
      'Tell me more'
    ]
  };
};

/**
 * Generate sadness/depression response
 */
const generateSadnessResponse = (studentName, analysis) => {
  const intensity = analysis.emotionalState.intensity;
  let message = '';

  if (intensity >= 2 || analysis.sentiment.label === 'very_negative') {
    message = `${studentName}, thank you for sharing that with me. I'm really sorry you're going through this difficult time. What you're feeling is valid, and you don't have to go through it alone.\n\n` +
      `It sounds like you could benefit from talking to someone who can provide professional support. Would you like to:\n` +
      `• Schedule an appointment with a counselor\n` +
      `• Join a peer support group\n` +
      `• Explore self-help resources\n` +
      `• Talk more about what you're experiencing`;
  } else {
    message = `Hi ${studentName}, I'm sorry you're feeling down. It takes courage to reach out, and I'm glad you did.\n\n` +
      `Here are some things that might help:\n` +
      `• Talking to a counselor\n` +
      `• Connecting with peer support\n` +
      `• Self-care resources\n\n` +
      `What would be most helpful for you right now?`;
  }

  return {
    message,
    action: 'OFFER_SUPPORT',
    urgency: intensity >= 2 ? 'medium' : 'low',
    tone: 'warm-empathetic',
    resources: ['counseling-service', 'peer-support', 'self-help'],
    followUpSuggestions: [
      'Book counseling appointment',
      'Find support group',
      'Show self-care tips',
      'I want to talk more'
    ]
  };
};

/**
 * Generate happy/positive response
 */
const generateHappyResponse = (studentName, analysis) => {
  return {
    message: `That's wonderful to hear, ${studentName}! 😊 I'm so glad you're feeling good. ` +
      `It's important to celebrate these positive moments.\n\n` +
      `Is there anything specific that's contributing to your good mood? ` +
      `Sometimes understanding what makes us happy can help us recreate those feelings when times are tough.\n\n` +
      `How can I support you today?`,
    action: 'POSITIVE_REINFORCEMENT',
    urgency: 'low',
    tone: 'warm-positive',
    resources: ['wellness-tips', 'positive-psychology'],
    followUpSuggestions: [
      'Tell me more',
      'Learn about maintaining wellness',
      'Nothing right now, just wanted to share'
    ]
  };
};

/**
 * Generate academic stress response
 */
const generateAcademicStressResponse = (studentName, analysis) => {
  return {
    message: `${studentName}, I understand that academic pressure can be really stressful. Many students face similar challenges, and there are resources available to help.\n\n` +
      `I can help you with:\n` +
      `• Stress management techniques\n` +
      `• Time management strategies\n` +
      `• Academic counseling\n` +
      `• Study skills resources\n\n` +
      `What aspect of your academic life is causing the most stress?`,
    action: 'PROVIDE_RESOURCES',
    urgency: 'low',
    tone: 'understanding-practical',
    resources: ['academic-support', 'stress-management', 'study-skills'],
    followUpSuggestions: [
      'Show stress management tips',
      'Book academic counseling',
      'Time management help',
      'Tell me more'
    ]
  };
};

/**
 * Generate relationship response
 */
const generateRelationshipResponse = (studentName, analysis) => {
  return {
    message: `${studentName}, relationship challenges can be really tough to navigate. It's good that you're reaching out.\n\n` +
      `Our counselors are experienced in helping with:\n` +
      `• Relationship communication\n` +
      `• Family dynamics\n` +
      `• Friendship concerns\n` +
      `• Conflict resolution\n\n` +
      `Would you like to talk to a counselor about this, or would you prefer some resources on communication and relationships?`,
    action: 'OFFER_SUPPORT',
    urgency: 'low',
    tone: 'understanding',
    resources: ['relationship-counseling', 'communication-skills'],
    followUpSuggestions: [
      'Book counseling session',
      'Show communication resources',
      'Tell me more',
      'I need immediate help'
    ]
  };
};

/**
 * Generate sleep issues response
 */
const generateSleepResponse = (studentName, analysis) => {
  return {
    message: `${studentName}, sleep problems can really affect how you feel during the day. I'm glad you're addressing this.\n\n` +
      `I can share resources on:\n` +
      `• Sleep hygiene tips\n` +
      `• Relaxation techniques for better sleep\n` +
      `• When to seek professional help\n\n` +
      `If sleep issues are significantly impacting your daily life, I'd also recommend speaking with a counselor or healthcare provider.\n\n` +
      `What would be most helpful?`,
    action: 'PROVIDE_RESOURCES',
    urgency: 'low',
    tone: 'calm-helpful',
    resources: ['sleep-hygiene', 'relaxation', 'health-services'],
    followUpSuggestions: [
      'Show sleep tips',
      'Try relaxation exercise',
      'Book counseling',
      'Tell me more'
    ]
  };
};

/**
 * Generate peer support response
 */
const generatePeerSupportResponse = (studentName, analysis) => {
  return {
    message: `${studentName}, peer support groups can be incredibly valuable. Connecting with others who understand what you're going through can make a real difference.\n\n` +
      `We have several support groups:\n` +
      `• Anxiety & Stress Management\n` +
      `• Depression Support\n` +
      `• General Wellness\n` +
      `• Academic Success\n\n` +
      `These groups meet weekly and provide a safe, confidential space to share and connect.\n\n` +
      `Would you like information about joining a group?`,
    action: 'SHOW_SUPPORT_GROUPS',
    urgency: 'low',
    tone: 'encouraging',
    resources: ['peer-support', 'support-groups'],
    followUpSuggestions: [
      'Show support groups',
      'Tell me about groups',
      'How do I join?',
      'Book individual counseling instead'
    ]
  };
};

/**
 * Generate relaxation resource response
 */
const generateRelaxationResponse = (studentName, analysis) => {
  return {
    message: `${studentName}, relaxation techniques can be really helpful for managing stress and anxiety. I have several resources that might work for you.\n\n` +
      `Would you like to try:\n` +
      `• 5-minute breathing exercise\n` +
      `• Guided meditation (10-15 min)\n` +
      `• Progressive muscle relaxation\n` +
      `• Mindfulness exercises\n\n` +
      `All of these are free and you can do them right now. What sounds good?`,
    action: 'SHOW_RELAXATION_RESOURCES',
    urgency: 'low',
    tone: 'calm-guiding',
    resources: ['breathing-exercise', 'meditation', 'relaxation', 'mindfulness'],
    followUpSuggestions: [
      'Breathing exercise',
      'Guided meditation',
      'Muscle relaxation',
      'Show all resources'
    ]
  };
};

/**
 * Generate feedback response
 */
const generateFeedbackResponse = (studentName, analysis) => {
  return {
    message: `You're very welcome, ${studentName}! I'm so glad I could help. Your wellbeing matters, and I'm here whenever you need support.\n\n` +
      `Remember:\n` +
      `• You can reach out anytime\n` +
      `• Our counseling services are confidential\n` +
      `• There's no problem too small or too big\n\n` +
      `Is there anything else I can help you with today?`,
    action: 'CONTINUE_CONVERSATION',
    urgency: 'low',
    tone: 'warm-appreciative',
    resources: [],
    followUpSuggestions: [
      'Book a follow-up session',
      'Explore more resources',
      'No, thank you',
      'Tell me about other services'
    ]
  };
};

/**
 * Generate greeting response
 */
const generateGreetingResponse = (studentName, analysis) => {
  return {
    message: `Hello ${studentName}! 👋 Welcome to the Campus Wellness Support Chat. I'm here to help you with mental health resources, appointment booking, and support.\n\n` +
      `I can assist you with:\n` +
      `• Scheduling counseling appointments\n` +
      `• Finding mental health resources\n` +
      `• Relaxation and coping techniques\n` +
      `• Peer support groups\n` +
      `• Crisis support (available 24/7)\n\n` +
      `How can I support you today?`,
    action: 'CONTINUE_CONVERSATION',
    urgency: 'low',
    tone: 'friendly-welcoming',
    resources: [],
    followUpSuggestions: [
      'Book an appointment',
      'I need help with anxiety',
      'Tell me about resources',
      'I\'m in crisis'
    ]
  };
};

/**
 * Generate default/unknown response
 */
const generateDefaultResponse = (studentName, analysis) => {
  return {
    message: `${studentName}, I want to make sure I understand how I can best help you. Could you tell me a bit more about what's on your mind?\n\n` +
      `I'm here to help with:\n` +
      `• Mental health support\n` +
      `• Booking counseling appointments\n` +
      `• Relaxation and coping resources\n` +
      `• Crisis support\n\n` +
      `What would be most helpful for you right now?`,
    action: 'CONTINUE_CONVERSATION',
    urgency: 'low',
    tone: 'open-supportive',
    resources: [],
    followUpSuggestions: [
      'I\'m feeling anxious',
      'I\'m feeling sad',
      'I want to book an appointment',
      'I need crisis help'
    ]
  };
};

module.exports = {
  generateResponse
};