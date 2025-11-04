const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  // Student Information
  studentName: {
    type: String,
    required: [true, 'Student name is required'],
    trim: true
  },
  studentEmail: {
    type: String,
    required: [true, 'Student email is required'],
    lowercase: true,
    trim: true
  },
  studentPhone: {
    type: String,
    trim: true
  },

  // Counselor Information
  counselorName: {
    type: String,
    default: 'To be assigned'
  },
  counselorType: {
    type: String,
    enum: ['general', 'crisis', 'academic', 'mental-health', 'career'],
    default: 'general'
  },

  // Appointment Details
  appointmentDate: {
    type: Date,
    required: [true, 'Appointment date is required']
  },
  timeSlot: {
    type: String,
    required: [true, 'Time slot is required']
  },
  duration: {
    type: Number,
    default: 60, // minutes
    min: 30,
    max: 120
  },

  // Booking Details
  reason: {
    type: String,
    required: [true, 'Reason for appointment is required']
  },
  urgency: {
    type: String,
    enum: ['low', 'medium', 'high', 'crisis'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no-show'],
    default: 'pending'
  },

  // Additional Information
  notes: {
    type: String,
    maxlength: 500
  },
  isFirstTime: {
    type: Boolean,
    default: true
  },
  reminderSent: {
    type: Boolean,
    default: false
  },

  // Cancellation Details (if applicable)
  cancellationReason: String,
  cancelledAt: Date,
  cancelledBy: {
    type: String,
    enum: ['student', 'counselor', 'system']
  }

}, {
  timestamps: true // Adds createdAt and updatedAt automatically
});

// Index for faster queries
bookingSchema.index({ studentEmail: 1, appointmentDate: -1 });
bookingSchema.index({ status: 1 });

// Method to check if booking can be cancelled
bookingSchema.methods.canBeCancelled = function() {
  const now = new Date();
  const appointmentTime = new Date(this.appointmentDate);
  const hoursDifference = (appointmentTime - now) / (1000 * 60 * 60);
  
  // Can cancel if appointment is more than 24 hours away and not already cancelled/completed
  return hoursDifference > 24 && !['cancelled', 'completed'].includes(this.status);
};

// Static method to get upcoming bookings
bookingSchema.statics.getUpcomingBookings = function(email) {
  return this.find({
    studentEmail: email,
    appointmentDate: { $gte: new Date() },
    status: { $in: ['pending', 'confirmed'] }
  }).sort({ appointmentDate: 1 });
};

module.exports = mongoose.model('Booking', bookingSchema);
