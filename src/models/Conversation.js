const mongoose = require('mongoose');

// Sub-schema for individual messages
const messageSchema = new mongoose.Schema({
  sender: {
    type: String,
    enum: ['user', 'bot'],
    required: true
  },
  message: {
    type: String,
    required: true,
    maxlength: 2000
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  intent: {
    type: String,
    default: 'UNKNOWN'
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1
  },
  sentiment: {
    score: Number,
    comparative: Number,
    label: {
      type: String,
      enum: ['positive', 'neutral', 'negative', 'very_negative']
    }
  },
  action: String, // Action taken by bot (e.g., 'SHOW_CRISIS_OPTIONS')
  metadata: mongoose.Schema.Types.Mixed // For additional data
}, { _id: true });

// Main conversation schema
const conversationSchema = new mongoose.Schema({
  // Student Information
  studentName: {
    type: String,
    required: [true, 'Student name is required'],
    trim: true
  },
  studentEmail: {
    type: String,
    trim: true,
    lowercase: true
  },
  studentId: {
    type: String,
    trim: true
  },

  // Session Information
  sessionId: {
    type: String,
    required: true,
    unique: true
    // Removed: index: true (unique already creates an index)
  },
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: Date,
  duration: Number, // in seconds

  // Conversation Messages
  messages: [messageSchema],

  // Analytics Data
  totalMessages: {
    type: Number,
    default: 0
  },
  userMessages: {
    type: Number,
    default: 0
  },
  botMessages: {
    type: Number,
    default: 0
  },

  // Detected Patterns
  primaryIntent: String,
  detectedIntents: [{
    intent: String,
    count: Number
  }],
  
  overallSentiment: {
    type: String,
    enum: ['positive', 'neutral', 'negative', 'very_negative', 'mixed']
  },
  averageSentimentScore: Number,

  // Crisis Detection
  crisisDetected: {
    type: Boolean,
    default: false
  },
  crisisMessages: [{
    message: String,
    timestamp: Date,
    urgency: String
  }],

  // Outcomes
  outcome: {
    type: String,
    enum: [
      'booking_created',
      'resource_provided',
      'crisis_intervention',
      'general_support',
      'referral',
      'incomplete',
      'abandoned'
    ]
  },
  bookingCreated: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking'
  },
  resourcesProvided: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resource'
  }],

  // Status
  status: {
    type: String,
    enum: ['active', 'completed', 'abandoned'],
    default: 'active'
  },
  isActive: {
    type: Boolean,
    default: true
  },

  // User Feedback
  userRating: {
    type: Number,
    min: 1,
    max: 5
  },
  userFeedback: {
    type: String,
    maxlength: 500
  },

  // Technical Data
  ipAddress: String,
  userAgent: String,
  deviceType: String,

  // Flags
  needsReview: {
    type: Boolean,
    default: false
  },
  reviewNotes: String

}, {
  timestamps: true
});

// Indexes for performance
conversationSchema.index({ studentEmail: 1, createdAt: -1 });
// Removed duplicate: conversationSchema.index({ sessionId: 1 });
conversationSchema.index({ crisisDetected: 1, createdAt: -1 });
conversationSchema.index({ status: 1, isActive: 1 });
conversationSchema.index({ 'messages.intent': 1 });

// Virtual for conversation duration in minutes
conversationSchema.virtual('durationMinutes').get(function() {
  if (this.duration) {
    return Math.round(this.duration / 60);
  }
  return 0;
});

// Method to add a message
conversationSchema.methods.addMessage = function(messageData) {
  this.messages.push(messageData);
  this.totalMessages += 1;
  
  if (messageData.sender === 'user') {
    this.userMessages += 1;
  } else {
    this.botMessages += 1;
  }

  // Update intent tracking
  if (messageData.intent && messageData.intent !== 'UNKNOWN') {
    const intentIndex = this.detectedIntents.findIndex(
      i => i.intent === messageData.intent
    );
    
    if (intentIndex > -1) {
      this.detectedIntents[intentIndex].count += 1;
    } else {
      this.detectedIntents.push({
        intent: messageData.intent,
        count: 1
      });
    }

    // Update primary intent
    this.detectedIntents.sort((a, b) => b.count - a.count);
    this.primaryIntent = this.detectedIntents[0].intent;
  }

  // Crisis detection
  if (messageData.intent === 'FIRST_AID_SUPPORT') {
    this.crisisDetected = true;
    this.crisisMessages.push({
      message: messageData.message,
      timestamp: messageData.timestamp,
      urgency: 'HIGH'
    });
    this.needsReview = true;
  }

  return this.save();
};

// Method to end conversation
conversationSchema.methods.endConversation = function(outcome) {
  this.status = 'completed';
  this.isActive = false;
  this.endTime = new Date();
  
  if (this.startTime && this.endTime) {
    this.duration = Math.floor((this.endTime - this.startTime) / 1000);
  }
  
  if (outcome) {
    this.outcome = outcome;
  }

  return this.save();
};

// Method to calculate average sentiment
conversationSchema.methods.calculateAverageSentiment = function() {
  const sentimentScores = this.messages
    .filter(m => m.sentiment && m.sentiment.score !== undefined)
    .map(m => m.sentiment.score);

  if (sentimentScores.length > 0) {
    const average = sentimentScores.reduce((a, b) => a + b, 0) / sentimentScores.length;
    this.averageSentimentScore = average;

    // Determine overall sentiment
    if (average > 2) {
      this.overallSentiment = 'positive';
    } else if (average > 0) {
      this.overallSentiment = 'neutral';
    } else if (average > -2) {
      this.overallSentiment = 'negative';
    } else {
      this.overallSentiment = 'very_negative';
    }
  }

  return this;
};

// Static method to get active conversations
conversationSchema.statics.getActiveConversations = function() {
  return this.find({ status: 'active', isActive: true }).sort({ updatedAt: -1 });
};

// Static method to get conversations needing review
conversationSchema.statics.getNeedingReview = function() {
  return this.find({ needsReview: true }).sort({ createdAt: -1 });
};

// Static method to get crisis conversations
conversationSchema.statics.getCrisisConversations = function(startDate, endDate) {
  const query = { crisisDetected: true };
  
  if (startDate && endDate) {
    query.createdAt = { $gte: startDate, $lte: endDate };
  }
  
  return this.find(query).sort({ createdAt: -1 });
};

// Static method to get student conversation history
conversationSchema.statics.getStudentHistory = function(studentEmail, limit = 10) {
  return this.find({ studentEmail })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('-messages'); // Exclude messages for performance
};

module.exports = mongoose.model('Conversation', conversationSchema);