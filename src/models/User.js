const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  // Basic Information
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: 100
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    // Removed: index: true (unique already creates an index)
  },
  studentId: {
    type: String,
    unique: true,
    sparse: true, // Allows multiple null values
    trim: true
    // Removed: index: true (unique already creates an index)
  },
  phone: {
    type: String,
    trim: true
  },

  // Demographics (optional)
  age: {
    type: Number,
    min: 16,
    max: 100
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'non-binary', 'prefer-not-to-say', 'other']
  },
  yearOfStudy: {
    type: String,
    enum: ['freshman', 'sophomore', 'junior', 'senior', 'graduate', 'other']
  },
  major: String,

  // Account Status
  isActive: {
    type: Boolean,
    default: true
  },
  accountStatus: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'graduated'],
    default: 'active'
  },

  // Preferences
  preferences: {
    language: {
      type: String,
      default: 'en'
    },
    notificationsEnabled: {
      type: Boolean,
      default: true
    },
    emailNotifications: {
      type: Boolean,
      default: true
    },
    smsNotifications: {
      type: Boolean,
      default: false
    },
    preferredCounselorGender: {
      type: String,
      enum: ['male', 'female', 'no-preference'],
      default: 'no-preference'
    },
    preferredContactMethod: {
      type: String,
      enum: ['email', 'phone', 'sms'],
      default: 'email'
    }
  },

  // Mental Health Profile
  mentalHealthProfile: {
    primaryConcerns: [{
      type: String,
      enum: [
        'anxiety',
        'depression',
        'stress',
        'relationships',
        'academic-pressure',
        'sleep-issues',
        'eating-concerns',
        'trauma',
        'grief',
        'identity',
        'other'
      ]
    }],
    previousCounseling: {
      type: Boolean,
      default: false
    },
    currentMedication: {
      type: Boolean,
      default: false
    },
    emergencyContact: {
      name: String,
      relationship: String,
      phone: String,
      email: String
    }
  },

  // Usage Statistics
  statistics: {
    totalConversations: {
      type: Number,
      default: 0
    },
    totalBookings: {
      type: Number,
      default: 0
    },
    completedAppointments: {
      type: Number,
      default: 0
    },
    cancelledAppointments: {
      type: Number,
      default: 0
    },
    resourcesAccessed: {
      type: Number,
      default: 0
    },
    lastActiveDate: Date,
    firstInteractionDate: Date
  },

  // Risk Assessment
  riskAssessment: {
    level: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'low'
    },
    lastAssessmentDate: Date,
    crisisInterventions: {
      type: Number,
      default: 0
    },
    flaggedForReview: {
      type: Boolean,
      default: false
    },
    reviewNotes: String
  },

  // Consent & Privacy
  consents: {
    dataCollection: {
      type: Boolean,
      default: false
    },
    dataSharing: {
      type: Boolean,
      default: false
    },
    researchParticipation: {
      type: Boolean,
      default: false
    },
    consentDate: Date
  },

  // Session Management
  lastSessionId: String,
  lastLogin: Date,
  
  // Notes (for counselors/admins)
  internalNotes: [{
    note: String,
    createdBy: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]

}, {
  timestamps: true
});

// Indexes - Removed duplicates (email and studentId already indexed via unique: true)
// Removed: userSchema.index({ email: 1 });
// Removed: userSchema.index({ studentId: 1 });
userSchema.index({ 'riskAssessment.level': 1, isActive: 1 });
userSchema.index({ lastLogin: -1 });

// Virtual for full profile completion percentage
userSchema.virtual('profileCompletion').get(function() {
  let completed = 0;
  const total = 10;

  if (this.name) completed++;
  if (this.email) completed++;
  if (this.phone) completed++;
  if (this.age) completed++;
  if (this.gender) completed++;
  if (this.yearOfStudy) completed++;
  if (this.major) completed++;
  if (this.mentalHealthProfile.primaryConcerns.length > 0) completed++;
  if (this.mentalHealthProfile.emergencyContact.name) completed++;
  if (this.consents.dataCollection) completed++;

  return Math.round((completed / total) * 100);
});

// Method to update last active
userSchema.methods.updateLastActive = function() {
  this.statistics.lastActiveDate = new Date();
  this.lastLogin = new Date();
  
  if (!this.statistics.firstInteractionDate) {
    this.statistics.firstInteractionDate = new Date();
  }
  
  return this.save();
};

// Method to increment conversation count
userSchema.methods.incrementConversations = function() {
  this.statistics.totalConversations += 1;
  return this.updateLastActive();
};

// Method to increment bookings
userSchema.methods.incrementBookings = function() {
  this.statistics.totalBookings += 1;
  return this.save();
};

// Method to increment completed appointments
userSchema.methods.recordCompletedAppointment = function() {
  this.statistics.completedAppointments += 1;
  return this.save();
};

// Method to increment cancelled appointments
userSchema.methods.recordCancelledAppointment = function() {
  this.statistics.cancelledAppointments += 1;
  return this.save();
};

// Method to update risk level
userSchema.methods.updateRiskLevel = function(level, notes) {
  this.riskAssessment.level = level;
  this.riskAssessment.lastAssessmentDate = new Date();
  
  if (level === 'high' || level === 'critical') {
    this.riskAssessment.flaggedForReview = true;
  }
  
  if (notes) {
    this.riskAssessment.reviewNotes = notes;
  }
  
  return this.save();
};

// Method to record crisis intervention
userSchema.methods.recordCrisisIntervention = function() {
  this.riskAssessment.crisisInterventions += 1;
  return this.updateRiskLevel('critical', 'Crisis intervention triggered');
};

// Method to add internal note
userSchema.methods.addInternalNote = function(note, createdBy) {
  this.internalNotes.push({
    note,
    createdBy,
    createdAt: new Date()
  });
  return this.save();
};

// Static method to find high-risk users
userSchema.statics.getHighRiskUsers = function() {
  return this.find({
    'riskAssessment.level': { $in: ['high', 'critical'] },
    isActive: true
  }).sort({ 'riskAssessment.lastAssessmentDate': -1 });
};

// Static method to find users needing follow-up
userSchema.statics.getUsersNeedingFollowUp = function(daysInactive = 30) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysInactive);
  
  return this.find({
    'statistics.lastActiveDate': { $lt: cutoffDate },
    'riskAssessment.level': { $in: ['medium', 'high', 'critical'] },
    isActive: true
  });
};

// Static method to get active users
userSchema.statics.getActiveUsers = function(days = 7) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  return this.find({
    'statistics.lastActiveDate': { $gte: cutoffDate },
    isActive: true
  }).sort({ 'statistics.lastActiveDate': -1 });
};

module.exports = mongoose.model('User', userSchema);