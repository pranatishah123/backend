const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  // Basic Information
  title: {
    type: String,
    required: [true, 'Resource title is required'],
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: [true, 'Resource description is required'],
    maxlength: 1000
  },
  
  // Resource Type
  type: {
    type: String,
    required: true,
    enum: [
      'relaxation',
      'crisis-hotline',
      'peer-support',
      'meditation',
      'breathing-exercise',
      'article',
      'video',
      'app',
      'emergency',
      'counseling-service',
      'workshop',
      'self-help'
    ]
  },
  
  // Category for better filtering
  category: {
    type: String,
    required: true,
    enum: [
      'anxiety',
      'depression',
      'stress',
      'crisis',
      'general-wellness',
      'academic-support',
      'relationships',
      'sleep',
      'exercise',
      'nutrition'
    ]
  },
  
  // Content Details
  content: {
    type: String, // Full content/instructions
    maxlength: 5000
  },
  
  // Media/Links
  url: {
    type: String,
    trim: true
  },
  videoUrl: {
    type: String,
    trim: true
  },
  imageUrl: {
    type: String,
    trim: true
  },
  
  // Contact Information (for hotlines/services)
  contactInfo: {
    phone: String,
    email: String,
    address: String,
    hours: String
  },
  
  // Metadata
  duration: {
    type: Number, // in minutes
    min: 0
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  
  // Tags for searching
  tags: [{
    type: String,
    lowercase: true,
    trim: true
  }],
  
  // Availability
  isActive: {
    type: Boolean,
    default: true
  },
  isEmergency: {
    type: Boolean,
    default: false
  },
  
  // Rating & Usage
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  usageCount: {
    type: Number,
    default: 0
  },
  
  // For scheduled resources (workshops, etc.)
  schedule: {
    startDate: Date,
    endDate: Date,
    daysOfWeek: [String], // ['monday', 'wednesday', 'friday']
    time: String // "10:00 AM - 11:00 AM"
  },
  
  // Additional Info
  provider: {
    type: String,
    default: 'Campus Wellness Center'
  },
  notes: String

}, {
  timestamps: true
});

// Indexes for better search performance
resourceSchema.index({ type: 1, category: 1 });
resourceSchema.index({ tags: 1 });
resourceSchema.index({ isActive: 1, isEmergency: -1 });
resourceSchema.index({ title: 'text', description: 'text' }); // Text search

// Method to increment usage count
resourceSchema.methods.incrementUsage = function() {
  this.usageCount += 1;
  return this.save();
};

// Static method to get resources by type
resourceSchema.statics.getByType = function(type) {
  return this.find({ type, isActive: true }).sort({ rating: -1, usageCount: -1 });
};

// Static method to get emergency resources
resourceSchema.statics.getEmergencyResources = function() {
  return this.find({ isEmergency: true, isActive: true }).sort({ rating: -1 });
};

// Static method to search resources
resourceSchema.statics.searchResources = function(query) {
  return this.find({
    $text: { $search: query },
    isActive: true
  }).sort({ score: { $meta: 'textScore' } });
};

// Static method to get resources by category
resourceSchema.statics.getByCategory = function(category) {
  return this.find({ category, isActive: true }).sort({ rating: -1, usageCount: -1 });
};

// Static method to get popular resources
resourceSchema.statics.getPopular = function(limit = 10) {
  return this.find({ isActive: true })
    .sort({ usageCount: -1, rating: -1 })
    .limit(limit);
};

module.exports = mongoose.model('Resource', resourceSchema);
