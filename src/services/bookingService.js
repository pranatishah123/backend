const Booking = require('../models/Booking');
const User = require('../models/User');

/**
 * Booking Service
 * Handles all appointment booking operations
 */

// Get available time slots for a specific date
const getAvailableSlots = async (date) => {
  try {
    const requestedDate = new Date(date);
    requestedDate.setHours(0, 0, 0, 0);

    const nextDay = new Date(requestedDate);
    nextDay.setDate(nextDay.getDate() + 1);

    // Get all bookings for the requested date
    const existingBookings = await Booking.find({
      appointmentDate: {
        $gte: requestedDate,
        $lt: nextDay
      },
      status: { $in: ['pending', 'confirmed'] }
    }).select('timeSlot');

    // Define all possible time slots (9 AM to 5 PM, 1-hour slots)
    const allSlots = [
      '09:00 AM - 10:00 AM',
      '10:00 AM - 11:00 AM',
      '11:00 AM - 12:00 PM',
      '12:00 PM - 01:00 PM',
      '01:00 PM - 02:00 PM',
      '02:00 PM - 03:00 PM',
      '03:00 PM - 04:00 PM',
      '04:00 PM - 05:00 PM'
    ];

    // Get booked slots
    const bookedSlots = existingBookings.map(b => b.timeSlot);

    // Filter available slots
    const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot));

    return {
      success: true,
      date: requestedDate,
      availableSlots,
      bookedSlots,
      totalSlots: allSlots.length,
      availableCount: availableSlots.length
    };
  } catch (error) {
    console.error('Error getting available slots:', error);
    throw new Error('Failed to retrieve available slots');
  }
};

// Create a new booking
const createBooking = async (bookingData) => {
  try {
    const {
      studentName,
      studentEmail,
      studentPhone,
      appointmentDate,
      timeSlot,
      reason,
      urgency = 'medium',
      counselorType = 'general'
    } = bookingData;

    // Validate required fields
    if (!studentName || !studentEmail || !appointmentDate || !timeSlot || !reason) {
      throw new Error('Missing required fields');
    }

    // Check if slot is still available
    const existingBooking = await Booking.findOne({
      appointmentDate: new Date(appointmentDate),
      timeSlot,
      status: { $in: ['pending', 'confirmed'] }
    });

    if (existingBooking) {
      throw new Error('This time slot is no longer available');
    }

    // Check if date is in the future
    const bookingDate = new Date(appointmentDate);
    if (bookingDate < new Date()) {
      throw new Error('Cannot book appointments in the past');
    }

    // Create the booking
    const booking = new Booking({
      studentName,
      studentEmail,
      studentPhone,
      appointmentDate: bookingDate,
      timeSlot,
      reason,
      urgency,
      counselorType,
      status: urgency === 'crisis' ? 'confirmed' : 'pending'
    });

    await booking.save();

    // Update user statistics if user exists
    const user = await User.findOne({ email: studentEmail });
    if (user) {
      await user.incrementBookings();
      
      // Update risk level if crisis
      if (urgency === 'crisis') {
        await user.updateRiskLevel('high', 'Crisis booking created');
      }
    }

    return {
      success: true,
      booking,
      message: 'Booking created successfully'
    };
  } catch (error) {
    console.error('Error creating booking:', error);
    throw error;
  }
};

// Get user's bookings
const getUserBookings = async (email) => {
  try {
    const bookings = await Booking.find({ studentEmail: email })
      .sort({ appointmentDate: -1 });

    return {
      success: true,
      bookings,
      total: bookings.length
    };
  } catch (error) {
    console.error('Error getting user bookings:', error);
    throw new Error('Failed to retrieve bookings');
  }
};

// Get upcoming bookings for a user
const getUpcomingBookings = async (email) => {
  try {
    const bookings = await Booking.getUpcomingBookings(email);

    return {
      success: true,
      bookings,
      count: bookings.length
    };
  } catch (error) {
    console.error('Error getting upcoming bookings:', error);
    throw new Error('Failed to retrieve upcoming bookings');
  }
};

// Cancel a booking
const cancelBooking = async (bookingId, cancelledBy = 'student', reason) => {
  try {
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      throw new Error('Booking not found');
    }

    // Check if booking can be cancelled
    if (!booking.canBeCancelled()) {
      throw new Error('Cannot cancel booking less than 24 hours before appointment');
    }

    if (['cancelled', 'completed'].includes(booking.status)) {
      throw new Error('Booking is already cancelled or completed');
    }

    // Update booking
    booking.status = 'cancelled';
    booking.cancelledAt = new Date();
    booking.cancelledBy = cancelledBy;
    booking.cancellationReason = reason;

    await booking.save();

    // Update user statistics
    const user = await User.findOne({ email: booking.studentEmail });
    if (user) {
      await user.recordCancelledAppointment();
    }

    return {
      success: true,
      booking,
      message: 'Booking cancelled successfully'
    };
  } catch (error) {
    console.error('Error cancelling booking:', error);
    throw error;
  }
};

// Complete a booking
const completeBooking = async (bookingId, notes) => {
  try {
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.status === 'cancelled') {
      throw new Error('Cannot complete a cancelled booking');
    }

    booking.status = 'completed';
    if (notes) {
      booking.notes = notes;
    }

    await booking.save();

    // Update user statistics
    const user = await User.findOne({ email: booking.studentEmail });
    if (user) {
      await user.recordCompletedAppointment();
    }

    return {
      success: true,
      booking,
      message: 'Booking marked as completed'
    };
  } catch (error) {
    console.error('Error completing booking:', error);
    throw error;
  }
};

// Get all bookings (for admin)
const getAllBookings = async (filters = {}) => {
  try {
    const { status, urgency, startDate, endDate, limit = 50 } = filters;

    const query = {};

    if (status) {
      query.status = status;
    }

    if (urgency) {
      query.urgency = urgency;
    }

    if (startDate && endDate) {
      query.appointmentDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const bookings = await Booking.find(query)
      .sort({ appointmentDate: -1 })
      .limit(limit);

    return {
      success: true,
      bookings,
      count: bookings.length
    };
  } catch (error) {
    console.error('Error getting all bookings:', error);
    throw new Error('Failed to retrieve bookings');
  }
};

// Get booking by ID
const getBookingById = async (bookingId) => {
  try {
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      throw new Error('Booking not found');
    }

    return {
      success: true,
      booking
    };
  } catch (error) {
    console.error('Error getting booking:', error);
    throw error;
  }
};

module.exports = {
  getAvailableSlots,
  createBooking,
  getUserBookings,
  getUpcomingBookings,
  cancelBooking,
  completeBooking,
  getAllBookings,
  getBookingById
};