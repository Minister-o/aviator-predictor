// Aviator Predictor - Static Version for Surge Deployment

// In-memory storage (frontend only)
let users = JSON.parse(localStorage.getItem('aviator_users') || '{}');
let predictions = JSON.parse(localStorage.getItem('aviator_predictions') || '{}');

// Helper function to generate predictions
function generatePrediction() {
  const confidence = Math.floor(Math.random() * 26) + 70;
  
  let prediction;
  if (confidence > 90) {
    prediction = (Math.random() * 5 + 2).toFixed(2);
  } else if (confidence > 80) {
    prediction = (Math.random() * 3 + 1.5).toFixed(2);
  } else {
    prediction = (Math.random() * 2 + 1.1).toFixed(2);
  }
  
  return {
    value: parseFloat(prediction),
    confidence: confidence
  };
}

// User authentication (frontend only)
function authenticateUser(username, phone) {
  if (!username || !phone) {
    return { success: false, message: 'Username and phone number are required' };
  }

  const userId = `${username}_${phone}`;
  if (!users[userId]) {
    users[userId] = {
      id: userId,
      username: username,
      phone: phone,
      credits: 100,
      createdAt: new Date().toISOString()
    };
    localStorage.setItem('aviator_users', JSON.stringify(users));
  }

  return { 
    success: true, 
    user: users[userId],
    token: btoa(userId) // Simple token for frontend
  };
}

// DOM Elements
const authSection = document.getElementById('auth-section');
const predictionSection = document.getElementById('prediction-section');
const authForm = document.getElementById('auth-form');
const authMessage = document.getElementById('auth-message');
const disconnectBtn = document.getElementById('disconnect-btn');
const currentMultiplier = document.getElementById('current-multiplier');
const nextPrediction = document.getElementById('next-prediction');
const confidenceLevel = document.getElementById('confidence-level');
const confidencePercent = document.getElementById('confidence-percent');

// State variables
let isAuthenticated = false;
let authToken = null;
let predictionInterval;
let socket;

// API Configuration
const API_BASE_URL = 'https://aviator-predictor-vb45.onrender.com/api';

// Authentication
authForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const phone = document.getElementById('phone').value;
    
    // Simple validation
    if (!username || !phone) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    // Authenticate with backend
    authenticateUser(username, phone);
});

// Disconnect button
disconnectBtn.addEventListener('click', function() {
    disconnectUser();
});

// Authenticate user with backend
async function authenticateUser(username, phone) {
    showMessage('Connecting to server...', 'info');
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, phone })
        });
        
        if (response.status === 0) {
            showMessage('Unable to connect to server. Please make sure the server is running.', 'error');
            return;
        }
        
        const data = await response.json();
        
        if (data.success) {
            authToken = data.token;
            isAuthenticated = true;
            
            authSection.classList.add('hidden');
            predictionSection.classList.remove('hidden');
            
            startRealTimeConnection();
            loadBettingApps();
            
            showMessage(`Welcome back, ${username}! You're now connected.`, 'success');
        } else {
            showMessage(data.message || 'Authentication failed', 'error');
        }
    } catch (error) {
        console.error('Authentication error:', error);
        showMessage('Connection error. Please try again.', 'error');
    }
}

// Disconnect user
function disconnectUser() {
    isAuthenticated = false;
    authToken = null;
    
    // Disconnect socket
    if (socket) {
        socket.disconnect();
    }
    
    // Show auth section and hide prediction section
    authSection.classList.remove('hidden');
    predictionSection.classList.add('hidden');
    
    // Reset form
    authForm.reset();
    authMessage.className = 'message';
    authMessage.style.display = 'none';
}

// Show message
function showMessage(text, type) {
    authMessage.textContent = text;
    authMessage.className = `message ${type}`;
    authMessage.style.display = 'block';
    
    // Hide message after 10 seconds for error messages, 5 seconds for others
    const timeout = type === 'error' ? 10000 : 5000;
    setTimeout(() => {
        authMessage.style.display = 'none';
    }, timeout);
}

// Start real-time connection with Socket.IO
function startRealTimeConnection() {
    // Connect to Socket.IO server
    socket = io('https://aviator-predictor-vb45.onrender.com');
    
    // Connection success
    socket.on('connect', function() {
        console.log('Connected to real-time server');
    });
    
    // Listen for prediction updates
    socket.on('predictionUpdate', function(data) {
        nextPrediction.textContent = data.value + 'x';
        confidenceLevel.style.width = data.confidence + '%';
        confidencePercent.textContent = data.confidence + '%';
    });
    
    // Listen for game updates
    socket.on('gameUpdate', function(data) {
        currentMultiplier.textContent = data.multiplier + 'x';
    });
    
    // Handle connection errors
    socket.on('connect_error', function(error) {
        console.log('Real-time connection error:', error);
        showMessage('Real-time updates temporarily unavailable. Please check your connection.', 'error');
    });
    
    socket.on('disconnect', function(reason) {
        console.log('Disconnected from server:', reason);
        if (reason === 'io server disconnect') {
            // Disconnection was initiated by the server
            showMessage('Server disconnected. Please refresh the page.', 'error');
        }
    });
}

// Load betting apps
async function loadBettingApps() {
    if (!isAuthenticated) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/betting-apps`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
            }
        });
        
        // Check if server is reachable
        if (response.status === 0) {
            showMessage('Unable to connect to server for betting apps.', 'error');
            return;
        }
        
        const data = await response.json();
        
        if (data.success) {
            // Update UI with betting app information
            updateBettingAppStatus(data.bettingApps);
        } else {
            showMessage(`Failed to load betting apps: ${data.message}`, 'error');
        }
    } catch (error) {
        console.error('Error fetching betting apps:', error);
        showMessage('Error loading betting apps. Please try again.', 'error');
    }
}

// Update betting app status in UI
function updateBettingAppStatus(apps) {
    const appList = document.querySelector('.app-list');
    appList.innerHTML = '';
    
    apps.forEach(app => {
        const appItem = document.createElement('div');
        appItem.className = 'app-item';
        appItem.innerHTML = `
            <span class="app-name">${app.name}</span>
            <span class="app-status ${app.connected ? 'connected' : 'disconnected'}">
                ${app.connected ? 'Connected' : 'Disconnected'}
            </span>
            ${!app.connected ? '<button class="btn btn-small reconnect-btn" data-app="' + app.name + '">Connect</button>' : ''}
        `;
        
        appList.appendChild(appItem);
    });
    
    // Add event listeners to connect buttons
    document.querySelectorAll('.reconnect-btn').forEach(button => {
        button.addEventListener('click', function() {
            const appName = this.getAttribute('data-app');
            connectBettingApp(appName);
        });
    });
}

// Connect to a betting app
async function connectBettingApp(appName) {
    if (!isAuthenticated) return;
    
    try {
        // Show connecting message
        showMessage(`Connecting to ${appName}...`, 'info');
        
        // In a real implementation, you would collect credentials from the user
        // For this demo, we'll use dummy credentials
        const credentials = {
            username: 'demo_user',
            password: 'demo_password'
        };
        
        const response = await fetch(`${API_BASE_URL}/betting-apps/connect`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ appName, credentials })
        });
        
        // Check if server is reachable
        if (response.status === 0) {
            showMessage('Unable to connect to server for betting app connection.', 'error');
            return;
        }
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(`Successfully connected to ${appName}`, 'success');
            // Reload betting apps to update UI
            loadBettingApps();
        } else {
            showMessage(`Failed to connect to ${appName}: ${data.message}`, 'error');
        }
    } catch (error) {
        console.error('Error connecting to betting app:', error);
        showMessage(`Connection error with ${appName}. Please check your connection and try again.`, 'error');
    }
}

// Disconnect from a betting app
async function disconnectBettingApp(appName) {
    if (!isAuthenticated) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/betting-apps/disconnect`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ appName })
        });
        
        // Check if server is reachable
        if (response.status === 0) {
            showMessage('Unable to connect to server for betting app disconnection.', 'error');
            return;
        }
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(`Disconnected from ${appName}`, 'success');
            // Reload betting apps to update UI
            loadBettingApps();
        } else {
            showMessage(`Failed to disconnect from ${appName}: ${data.message}`, 'error');
        }
    } catch (error) {
        console.error('Error disconnecting from betting app:', error);
        showMessage(`Disconnection error with ${appName}. Please try again.`, 'error');
    }
}

// Get betting app balance
async function getAppBalance(appName) {
    if (!isAuthenticated) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/betting-apps/${appName}/balance`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
            }
        });
        
        // Check if server is reachable
        if (response.status === 0) {
            throw new Error('Unable to connect to server');
        }
        
        const data = await response.json();
        
        if (data.success) {
            return data.balance;
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error fetching app balance:', error);
        throw error;
    }
}

// Place a bet
async function placeBet(appName, betData) {
    if (!isAuthenticated) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/betting-apps/${appName}/bet`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ betData })
        });
        
        // Check if server is reachable
        if (response.status === 0) {
            throw new Error('Unable to connect to server');
        }
        
        const data = await response.json();
        
        return data;
    } catch (error) {
        console.error('Error placing bet:', error);
        throw error;
    }
}

// Get betting history
async function getBettingHistory(appName, limit = 10) {
    if (!isAuthenticated) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/betting-apps/${appName}/history?limit=${limit}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
            }
        });
        
        // Check if server is reachable
        if (response.status === 0) {
            throw new Error('Unable to connect to server');
        }
        
        const data = await response.json();
        
        if (data.success) {
            return data.history;
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error fetching betting history:', error);
        throw error;
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    console.log('Aviator Predictor initialized');
    showMessage('Please enter your username and phone number to connect', 'info');
});
