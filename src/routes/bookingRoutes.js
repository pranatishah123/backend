const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

/**
 * Booking Routes
 * Base path: /api/bookings
 */

// Get all bookings (admin)
router.get('/', bookingController.getAllBookings);

// Get available time slots
router.get('/available-slots', bookingController.getAvailableSlots);

// Get upcoming bookings for a user
router.get('/upcoming/:email', bookingController.getUpcomingBookings);

// Get user's bookings
router.get('/user/:email', bookingController.getUserBookings);

// Get booking by ID
router.get('/:id', bookingController.getBookingById);

// Create a new booking
router.post('/', bookingController.createBooking);

// Cancel a booking
router.put('/:id/cancel', bookingController.cancelBooking);

// Complete a booking (admin)
router.put('/:id/complete', bookingController.completeBooking);

// Update booking status (admin)
router.put('/:id/status', bookingController.updateBookingStatus);

module.exports = router;