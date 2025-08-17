// Load environment variables
require('dotenv').config();

// Import dependencies
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const http = require('http');
const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');

// Import betting app integration module
const bettingApps = require('./bettingApps');

// Initialize Express app
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// In-memory storage for users and predictions
const users = {};
const predictions = {};

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'aviator_predictor_secret_key';

// Helper function to generate predictions
function generatePrediction() {
  // This is a simplified prediction algorithm
  // In a real implementation, this would be more complex and based on actual data
  
  // Generate a random confidence level between 70% and 95%
  const confidence = Math.floor(Math.random() * 26) + 70;
  
  // Generate prediction based on confidence and game patterns
  let prediction;
  if (confidence > 90) {
    // High confidence prediction
    prediction = (Math.random() * 5 + 2).toFixed(2);
  } else if (confidence > 80) {
    // Medium-high confidence prediction
    prediction = (Math.random() * 3 + 1.5).toFixed(2);
  } else {
    // Lower confidence prediction
    prediction = (Math.random() * 2 + 1.1).toFixed(2);
  }
  
  return {
    value: parseFloat(prediction),
    confidence: confidence
  };
}

// API Routes

// User authentication
app.post('/api/auth', (req, res) => {
  try {
    const { username, phone } = req.body;
    
    // Validate input
    if (!username || !phone) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username and phone number are required' 
      });
    }
    
    // Check if user exists
    if (!users[username]) {
      // Create new user
      users[username] = {
        username,
        phone,
        createdAt: new Date(),
        lastPrediction: new Date(),
        connectedApps: []
      };
    } else {
      // Update phone number if different
      if (users[username].phone !== phone) {
        users[username].phone = phone;
      }
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: username, username: username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({
      success: true,
      message: 'Authentication successful',
      token,
      user: {
        id: username,
        username: username,
        phone: users[username].phone
      }
    });
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
});

// Get prediction
app.get('/api/predict', authenticateToken, (req, res) => {
  try {
    // In a real implementation, this would use actual game data
    const prediction = generatePrediction();
    
    // Save prediction to in-memory storage
    if (!predictions[req.user.userId]) {
      predictions[req.user.userId] = [];
    }
    
    predictions[req.user.userId].push({
      userId: req.user.userId,
      predictionValue: prediction.value,
      confidence: prediction.confidence,
      timestamp: new Date()
    });
    
    // Update user's last prediction timestamp
    if (users[req.user.userId]) {
      users[req.user.userId].lastPrediction = new Date();
    }
    
    res.json({
      success: true,
      prediction: prediction,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Prediction error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to generate prediction' 
    });
  }
});

// Get connected betting apps
app.get('/api/betting-apps', authenticateToken, async (req, res) => {
  try {
    // Get user connections from the betting app integration module
    const connections = await bettingApps.getUserConnections(req.user.userId);
    
    res.json({
      success: true,
      bettingApps: connections
    });
  } catch (error) {
    console.error('Betting apps error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch betting apps' 
    });
  }
});

// Connect to a betting app
app.post('/api/betting-apps/connect', authenticateToken, async (req, res) => {
  try {
    const { appName, credentials } = req.body;
    
    // Validate input
    if (!appName || !credentials) {
      return res.status(400).json({ 
        success: false, 
        message: 'App name and credentials are required' 
      });
    }
    
    // Connect to the app
    const result = await bettingApps.connectApp(req.user.userId, appName, credentials);
    
    if (result.success) {
      // Update user's connected apps
      if (users[req.user.userId]) {
        if (!users[req.user.userId].connectedApps.includes(appName)) {
          users[req.user.userId].connectedApps.push(appName);
        }
      }
    }
    
    res.json(result);
  } catch (error) {
    console.error('Betting app connection error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to connect to betting app' 
    });
  }
});

// Disconnect from a betting app
app.post('/api/betting-apps/disconnect', authenticateToken, async (req, res) => {
  try {
    const { appName } = req.body;
    
    // Validate input
    if (!appName) {
      return res.status(400).json({ 
        success: false, 
        message: 'App name is required' 
      });
    }
    
    // Disconnect from the app
    const result = await bettingApps.disconnectApp(req.user.userId, appName);
    
    if (result.success) {
      // Update user's connected apps
      if (users[req.user.userId]) {
        users[req.user.userId].connectedApps = 
          users[req.user.userId].connectedApps.filter(app => app !== appName);
      }
    }
    
    res.json(result);
  } catch (error) {
    console.error('Betting app disconnection error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to disconnect from betting app' 
    });
  }
});

// Get betting app balance
app.get('/api/betting-apps/:appName/balance', authenticateToken, async (req, res) => {
  try {
    const { appName } = req.params;
    
    // Get app balance
    const balance = await bettingApps.getAppBalance(req.user.userId, appName);
    
    res.json({
      success: true,
      appName,
      balance
    });
  } catch (error) {
    console.error('Betting app balance error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to fetch betting app balance' 
    });
  }
});

// Place a bet
app.post('/api/betting-apps/:appName/bet', authenticateToken, async (req, res) => {
  try {
    const { appName } = req.params;
    const { betData } = req.body;
    
    // Place the bet
    const result = await bettingApps.placeBet(req.user.userId, appName, betData);
    
    res.json(result);
  } catch (error) {
    console.error('Betting error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to place bet' 
    });
  }
});

// Get betting history
app.get('/api/betting-apps/:appName/history', authenticateToken, async (req, res) => {
  try {
    const { appName } = req.params;
    const { limit } = req.query;
    
    // Get betting history
    const history = await bettingApps.getBettingHistory(req.user.userId, appName, limit);
    
    res.json({
      success: true,
      appName,
      history
    });
  } catch (error) {
    console.error('Betting history error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to fetch betting history' 
    });
  }
});

// Middleware to authenticate JWT token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'Access token required' 
    });
  }
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ 
        success: false, 
        message: 'Invalid or expired token' 
      });
    }
    req.user = user;
    next();
  });
}

// Serve frontend files
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

// Socket.IO for real-time updates
io.on('connection', (socket) => {
  console.log('New client connected');
  
  // Send initial prediction
  const initialPrediction = generatePrediction();
  socket.emit('predictionUpdate', initialPrediction);
  
  // Send periodic updates
  const predictionInterval = setInterval(() => {
    const prediction = generatePrediction();
    socket.emit('predictionUpdate', prediction);
  }, 5000);
  
  // Send game multiplier updates
  const gameInterval = setInterval(() => {
    const multiplier = (Math.random() * 10 + 1).toFixed(2);
    socket.emit('gameUpdate', { multiplier: parseFloat(multiplier) });
  }, 2000);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected');
    clearInterval(predictionInterval);
    clearInterval(gameInterval);
  });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Aviator Predictor API available at http://localhost:${PORT}/api`);
});

module.exports = app;