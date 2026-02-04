const express = require('express');
const { processTelegramMessage } = require('./services/telegram');
const { pool } = require('./db/connection');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    // Check database connectivity if DATABASE_URL is set
    if (process.env.DATABASE_URL) {
      const dbResult = await pool.query('SELECT NOW()');
      res.json({ 
        status: 'ok', 
        service: 'david-genius',
        timestamp: new Date().toISOString(),
        database: 'connected'
      });
    } else {
      res.json({ 
        status: 'ok', 
        service: 'david-genius',
        timestamp: new Date().toISOString(),
        database: 'not_configured'
      });
    }
  } catch (error) {
    console.error('Health check failed:', error.message);
    res.status(500).json({
      status: 'error',
      service: 'david-genius',
      timestamp: new Date().toISOString(),
      database: 'disconnected',
      error: error.message
    });
  }
});

// Telegram webhook endpoint
app.post('/telegram', async (req, res) => {
  // Respond immediately to Telegram
  res.send('OK');
  
  // Process message asynchronously
  try {
    console.log('Received Telegram webhook:', JSON.stringify(req.body, null, 2));
    await processTelegramMessage(req.body);
  } catch (error) {
    console.error('Error processing Telegram message:', error);
  }
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'David-Genius AI Assistant',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/health',
      telegram: '/telegram (POST)'
    }
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`David-Genius server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

module.exports = app;
