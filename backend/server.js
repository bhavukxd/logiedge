const express = require('express');
const cors = require('cors');
const pool = require('./db');

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test database connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('Database connected successfully');
  }
});

// Import routes
const customersRoutes = require('./routes/customers');
const itemsRoutes = require('./routes/items');
const invoicesRoutes = require('./routes/invoices');

// Use routes
app.use('/api/customers', customersRoutes);
app.use('/api/items', itemsRoutes);
app.use('/api/invoices', invoicesRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ 
    status: 'running',
    message: 'LogiEdge Billing API Server',
    version: '1.0.0'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server is running on port ${PORT}`);
  console.log(`📍 API URL: http://localhost:${PORT}`);
});
