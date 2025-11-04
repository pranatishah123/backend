const bookingService = require('../services/bookingService');

/**
 * Booking Controller
 * Handles all appointment booking endpoints
 */

/**
 * Get available time slots
 * GET /api/bookings/available-slots?date=YYYY-MM-DD
 */
const getAvailableSlots = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        success: false,
        error: 'Date parameter is required (format: YYYY-MM-DD)'
      });
    }

    const result = await bookingService.getAvailableSlots(date);

    res.json(result);

  } catch (error) {
    console.error('Error getting available slots:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve available slots'
    });
  }
};

/**
 * Create a new booking
 * POST /api/bookings
 */
const createBooking = async (req, res) => {
  try {
    const bookingData = req.body;

    // Validate required fields
    const requiredFields = ['studentName', 'studentEmail', 'appointmentDate', 'timeSlot', 'reason'];
    const missingFields = requiredFields.filter(field => !bookingData[field]);

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Missing required fields: ${missingFields.join(', ')}`
      });
    }

    const result = await bookingService.createBooking(bookingData);

    res.status(201).json(result);

  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to create booking'
    });
  }
};

/**
 * Get user's bookings
 * GET /api/bookings/user/:email
 */
const getUserBookings = async (req, res) => {
  try {
    const { email } = req.params;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'Email is required'
      });
    }

    const result = await bookingService.getUserBookings(email);

    res.json(result);

  } catch (error) {
    console.error('Error getting user bookings:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve bookings'
    });
  }
};

/**
 * Get upcoming bookings for a user
 * GET /api/bookings/upcoming/:email
 */
const getUpcomingBookings = async (req, res) => {
  try {
    const { email } = req.params;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'Email is required'
      });
    }

    const result = await bookingService.getUpcomingBookings(email);

    res.json(result);

  } catch (error) {
    console.error('Error getting upcoming bookings:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve upcoming bookings'
    });
  }
};

/**
 * Get booking by ID
 * GET /api/bookings/:id
 */
const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await bookingService.getBookingById(id);

    res.json(result);

  } catch (error) {
    console.error('Error getting booking:', error);
    const statusCode = error.message === 'Booking not found' ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message || 'Failed to retrieve booking'
    });
  }
};

/**
 * Cancel a booking
 * PUT /api/bookings/:id/cancel
 */
const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { cancelledBy = 'student', reason } = req.body;

    const result = await bookingService.cancelBooking(id, cancelledBy, reason);

    res.json(result);

  } catch (error) {
    console.error('Error cancelling booking:', error);
    const statusCode = error.message === 'Booking not found' ? 404 : 400;
    res.status(statusCode).json({
      success: false,
      error: error.message || 'Failed to cancel booking'
    });
  }
};

/**
 * Complete a booking (admin)
 * PUT /api/bookings/:id/complete
 */
const completeBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;

    const result = await bookingService.completeBooking(id, notes);

    res.json(result);

  } catch (error) {
    console.error('Error completing booking:', error);
    const statusCode = error.message === 'Booking not found' ? 404 : 400;
    res.status(statusCode).json({
      success: false,
      error: error.message || 'Failed to complete booking'
    });
  }
};

/**
 * Get all bookings (admin)
 * GET /api/bookings
 */
const getAllBookings = async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      urgency: req.query.urgency,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      limit: req.query.limit
    };

    const result = await bookingService.getAllBookings(filters);

    res.json(result);

  } catch (error) {
    console.error('Error getting all bookings:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve bookings'
    });
  }
};

/**
 * Update booking status (admin)
 * PUT /api/bookings/:id/status
 */
const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        error: 'Status is required'
      });
    }

    const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed', 'no-show'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    // Route to appropriate service method based on status
    let result;
    if (status === 'cancelled') {
      result = await bookingService.cancelBooking(id, 'admin', notes);
    } else if (status === 'completed') {
      result = await bookingService.completeBooking(id, notes);
    } else {
      // For other status updates, we'll update directly
      const booking = await bookingService.getBookingById(id);
      if (!booking.success) {
        throw new Error('Booking not found');
      }
      
      booking.booking.status = status;
      if (notes) {
        booking.booking.notes = notes;
      }
      await booking.booking.save();
      
      result = {
        success: true,
        booking: booking.booking,
        message: `Booking status updated to ${status}`
      };
    }

    res.json(result);

  } catch (error) {
    console.error('Error updating booking status:', error);
    const statusCode = error.message === 'Booking not found' ? 404 : 400;
    res.status(statusCode).json({
      success: false,
      error: error.message || 'Failed to update booking status'
    });
  }
};

module.exports = {
  getAvailableSlots,
  createBooking,
  getUserBookings,
  getUpcomingBookings,
  getBookingById,
  cancelBooking,
  completeBooking,
  getAllBookings,
  updateBookingStatus
};