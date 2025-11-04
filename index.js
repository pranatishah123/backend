require('dotenv').config();
const express = require('express');
const cors = require('cors');  // ← NEW
const connectDB = require('./src/config/database');

// Import routes
const chatRoutes = require('./src/routes/chatRoutes');
const bookingRoutes = require('./src/routes/bookingRoutes');
const resourceRoutes = require('./src/routes/resourceRoutes');
const analyticsRoutes = require('./src/routes/analyticsRoutes');

const app = express();

// Enable CORS
app.use(cors());  // ← NEW

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
connectDB();

// API Routes
app.use('/api/chat', chatRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Mental Wellness Chatbot API',
    version: '1.0.0',
    endpoints: {
      chat: '/api/chat',
      bookings: '/api/bookings',
      resources: '/api/resources',
      analytics: '/api/analytics'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Something went wrong!',
    message: err.message
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    requestedUrl: req.url
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📊 API Endpoints:`);
  console.log(`   - Chat: http://localhost:${PORT}/api/chat`);
  console.log(`   - Bookings: http://localhost:${PORT}/api/bookings`);
  console.log(`   - Resources: http://localhost:${PORT}/api/resources`);
  console.log(`   - Analytics: http://localhost:${PORT}/api/analytics`);
});