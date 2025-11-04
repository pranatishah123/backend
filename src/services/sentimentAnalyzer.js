const Sentiment = require('sentiment');
const sentiment = new Sentiment();

/**
 * Sentiment Analyzer Service
 * Analyzes emotional content of user messages
 */

// Custom keywords for mental health context
const mentalHealthKeywords = {
  // Very negative keywords (crisis indicators)
  'suicide': -5,
  'kill myself': -5,
  'end it all': -5,
  'no point': -4,
  'hopeless': -4,
  'worthless': -4,
  'hate myself': -4,
  'want to die': -5,
  'can\'t go on': -4,
  'give up': -3,
  
  // Negative keywords
  'depressed': -3,
  'anxious': -3,
  'worried': -2,
  'scared': -2,
  'afraid': -2,
  'panic': -3,
  'overwhelmed': -3,
  'stressed': -2,
  'lonely': -2,
  'sad': -2,
  'crying': -2,
  'tired': -1,
  'exhausted': -2,
  'struggling': -2,
  'difficult': -1,
  'hard': -1,
  'pain': -2,
  'hurt': -2,
  'angry': -2,
  'frustrated': -2,
  'confused': -1,
  'lost': -2,
  'empty': -2,
  'numb': -2,
  
  // Positive keywords
  'better': 2,
  'improving': 2,
  'hopeful': 3,
  'happy': 3,
  'grateful': 3,
  'calm': 2,
  'peaceful': 3,
  'relieved': 2,
  'confident': 2,
  'strong': 2,
  'proud': 2,
  'excited': 2,
  'motivated': 2,
  'optimistic': 3,
  'healing': 2,
  'progress': 2,
  'wonderful': 3,
  'amazing': 3,
  'great': 2,
  'good': 1,
  'fine': 1,
  'okay': 1,
  'manageable': 1,
  'coping': 1,
  'thank you': 2,
  'appreciate': 2,
  'helpful': 2
};

// Register custom keywords
sentiment.registerLanguage('en', {
  labels: mentalHealthKeywords
});

/**
 * Analyze sentiment of a message
 * @param {string} message - The message to analyze
 * @returns {Object} Sentiment analysis result
 */
const analyzeSentiment = (message) => {
  try {
    if (!message || typeof message !== 'string') {
      throw new Error('Invalid message for sentiment analysis');
    }

    // Get sentiment analysis
    const result = sentiment.analyze(message);

    // Calculate comparative score (normalized by word count)
    const comparative = result.comparative;

    // Determine sentiment label
    let label;
    let intensity;

    if (comparative <= -0.5) {
      label = 'very_negative';
      intensity = 'high';
    } else if (comparative < -0.1) {
      label = 'negative';
      intensity = 'medium';
    } else if (comparative < 0.1) {
      label = 'neutral';
      intensity = 'low';
    } else if (comparative < 0.5) {
      label = 'positive';
      intensity = 'medium';
    } else {
      label = 'very_positive';
      intensity = 'high';
    }

    // Detect crisis keywords
    const crisisKeywords = [
      'suicide', 'kill myself', 'end it all', 'want to die',
      'no point living', 'better off dead', 'harm myself'
    ];

    const lowerMessage = message.toLowerCase();
    const crisisDetected = crisisKeywords.some(keyword => 
      lowerMessage.includes(keyword)
    );

    return {
      score: result.score,
      comparative: comparative,
      label: label,
      intensity: intensity,
      positive: result.positive,
      negative: result.negative,
      words: result.words.length,
      crisisDetected: crisisDetected,
      calculation: result.calculation,
      tokens: result.tokens
    };
  } catch (error) {
    console.error('Error analyzing sentiment:', error);
    return {
      score: 0,
      comparative: 0,
      label: 'neutral',
      intensity: 'low',
      positive: [],
      negative: [],
      words: 0,
      crisisDetected: false,
      error: error.message
    };
  }
};

/**
 * Analyze emotional state based on message
 * @param {string} message - The message to analyze
 * @returns {Object} Emotional state analysis
 */
const analyzeEmotionalState = (message) => {
  try {
    const lowerMessage = message.toLowerCase();
    
    const emotions = {
      anxiety: 0,
      depression: 0,
      stress: 0,
      anger: 0,
      happiness: 0,
      hope: 0,
      fear: 0,
      sadness: 0
    };

    // Anxiety indicators
    const anxietyKeywords = ['anxious', 'worried', 'nervous', 'panic', 'fear', 'scared', 'afraid'];
    anxietyKeywords.forEach(keyword => {
      if (lowerMessage.includes(keyword)) emotions.anxiety += 1;
    });

    // Depression indicators
    const depressionKeywords = ['depressed', 'hopeless', 'worthless', 'empty', 'numb', 'no point'];
    depressionKeywords.forEach(keyword => {
      if (lowerMessage.includes(keyword)) emotions.depression += 1;
    });

    // Stress indicators
    const stressKeywords = ['stressed', 'overwhelmed', 'pressure', 'too much', 'exhausted', 'can\'t cope'];
    stressKeywords.forEach(keyword => {
      if (lowerMessage.includes(keyword)) emotions.stress += 1;
    });

    // Anger indicators
    const angerKeywords = ['angry', 'frustrated', 'mad', 'furious', 'annoyed', 'irritated'];
    angerKeywords.forEach(keyword => {
      if (lowerMessage.includes(keyword)) emotions.anger += 1;
    });

    // Happiness indicators
    const happinessKeywords = ['happy', 'joy', 'excited', 'great', 'wonderful', 'amazing', 'good'];
    happinessKeywords.forEach(keyword => {
      if (lowerMessage.includes(keyword)) emotions.happiness += 1;
    });

    // Hope indicators
    const hopeKeywords = ['hopeful', 'better', 'improving', 'optimistic', 'progress', 'healing'];
    hopeKeywords.forEach(keyword => {
      if (lowerMessage.includes(keyword)) emotions.hope += 1;
    });

    // Fear indicators
    const fearKeywords = ['afraid', 'scared', 'terrified', 'fear', 'frightened'];
    fearKeywords.forEach(keyword => {
      if (lowerMessage.includes(keyword)) emotions.fear += 1;
    });

    // Sadness indicators
    const sadnessKeywords = ['sad', 'crying', 'tears', 'lonely', 'isolated', 'alone'];
    sadnessKeywords.forEach(keyword => {
      if (lowerMessage.includes(keyword)) emotions.sadness += 1;
    });

    // Determine primary emotion
    const primaryEmotion = Object.keys(emotions).reduce((a, b) => 
      emotions[a] > emotions[b] ? a : b
    );

    const hasStrongEmotion = emotions[primaryEmotion] > 0;

    return {
      emotions,
      primaryEmotion: hasStrongEmotion ? primaryEmotion : 'neutral',
      emotionalIntensity: emotions[primaryEmotion],
      needsSupport: emotions.depression > 0 || emotions.anxiety > 1 || emotions.stress > 1
    };
  } catch (error) {
    console.error('Error analyzing emotional state:', error);
    return {
      emotions: {},
      primaryEmotion: 'neutral',
      emotionalIntensity: 0,
      needsSupport: false,
      error: error.message
    };
  }
};

/**
 * Get urgency level based on sentiment
 * @param {Object} sentimentResult - Result from analyzeSentiment
 * @returns {string} Urgency level: 'low', 'medium', 'high', 'critical'
 */
const getUrgencyLevel = (sentimentResult) => {
  try {
    if (sentimentResult.crisisDetected) {
      return 'critical';
    }

    if (sentimentResult.label === 'very_negative') {
      return 'high';
    }

    if (sentimentResult.label === 'negative' && sentimentResult.intensity === 'medium') {
      return 'medium';
    }

    return 'low';
  } catch (error) {
    console.error('Error determining urgency level:', error);
    return 'medium';
  }
};

/**
 * Comprehensive message analysis
 * @param {string} message - The message to analyze
 * @returns {Object} Complete analysis result
 */
const analyzeMessage = (message) => {
  try {
    const sentimentResult = analyzeSentiment(message);
    const emotionalState = analyzeEmotionalState(message);
    const urgency = getUrgencyLevel(sentimentResult);

    return {
      sentiment: sentimentResult,
      emotionalState: emotionalState,
      urgency: urgency,
      requiresImmediateAttention: urgency === 'critical' || urgency === 'high',
      recommendedAction: getRecommendedAction(sentimentResult, emotionalState, urgency)
    };
  } catch (error) {
    console.error('Error analyzing message:', error);
    return {
      sentiment: { label: 'neutral', score: 0 },
      emotionalState: { primaryEmotion: 'neutral' },
      urgency: 'medium',
      requiresImmediateAttention: false,
      recommendedAction: 'provide_general_support',
      error: error.message
    };
  }
};

/**
 * Get recommended action based on analysis
 * @param {Object} sentiment - Sentiment result
 * @param {Object} emotionalState - Emotional state result
 * @param {string} urgency - Urgency level
 * @returns {string} Recommended action
 */
const getRecommendedAction = (sentiment, emotionalState, urgency) => {
  if (urgency === 'critical') {
    return 'crisis_intervention';
  }

  if (urgency === 'high') {
    return 'immediate_support';
  }

  if (emotionalState.needsSupport) {
    return 'provide_resources';
  }

  if (sentiment.label === 'positive' || sentiment.label === 'very_positive') {
    return 'positive_reinforcement';
  }

  return 'continue_conversation';
};

module.exports = {
  analyzeSentiment,
  analyzeEmotionalState,
  getUrgencyLevel,
  analyzeMessage
};