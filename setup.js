// Setup script for Aviator Predictor

const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Aviator Predictor Setup Script');
console.log('=====================================\n');

// Check if MongoDB is installed
function checkMongoDB() {
  return new Promise((resolve) => {
    exec('mongod --version', (error, stdout, stderr) => {
      if (error) {
        resolve(false);
      } else {
        resolve(true);
      }
    });
  });
}

// Check if Node.js is installed
function checkNode() {
  return new Promise((resolve) => {
    exec('node --version', (error, stdout, stderr) => {
      if (error) {
        resolve(false);
      } else {
        console.log(`✅ Node.js version: ${stdout.trim()}`);
        resolve(true);
      }
    });
  });
}

// Check if npm is installed
function checkNpm() {
  return new Promise((resolve) => {
    exec('npm --version', (error, stdout, stderr) => {
      if (error) {
        resolve(false);
      } else {
        console.log(`✅ npm version: ${stdout.trim()}`);
        resolve(true);
      }
    });
  });
}

// Install dependencies
function installDependencies() {
  return new Promise((resolve, reject) => {
    console.log('\n📦 Installing dependencies...');
    exec('npm install', (error, stdout, stderr) => {
      if (error) {
        reject(error);
      } else {
        console.log('✅ Dependencies installed successfully');
        resolve();
      }
    });
  });
}

// Check if .env file exists
function checkEnvFile() {
  const envPath = path.join(__dirname, '.env');
  return fs.existsSync(envPath);
}

// Create .env file if it doesn't exist
function createEnvFile() {
  const envPath = path.join(__dirname, '.env');
  const envContent = `# Server Configuration
PORT=3000

# JWT Secret
JWT_SECRET=aviator_predictor_secret_key_2023

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/aviatorpredictor

# Betting App API Keys (examples)
BETWINNER_API_KEY=your_betwinner_api_key_here
ONEXBET_API_KEY=your_1xbet_api_key_here
MELBET_API_KEY=your_melbet_api_key_here

# Development Settings
NODE_ENV=development
`;

  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env file created');
}

// Start MongoDB (if not running)
function startMongoDB() {
  return new Promise((resolve) => {
    console.log('\n🔄 Starting MongoDB...');
    // Try to start MongoDB as a background process
    exec('mongod --dbpath ./data --port 27017', (error, stdout, stderr) => {
      if (error) {
        console.log('⚠️  Could not start MongoDB automatically. Please start it manually.');
        console.log('   Run: mongod --dbpath /path/to/your/db');
        resolve();
      } else {
        console.log('✅ MongoDB started');
        resolve();
      }
    });
  });
}

// Main setup function
async function runSetup() {
  try {
    // Check Node.js
    const nodeInstalled = await checkNode();
    if (!nodeInstalled) {
      console.log('❌ Node.js is not installed. Please install Node.js first.');
      return;
    }

    // Check npm
    const npmInstalled = await checkNpm();
    if (!npmInstalled) {
      console.log('❌ npm is not installed. Please install npm first.');
      return;
    }

    // Check MongoDB
    const mongoInstalled = await checkMongoDB();
    if (!mongoInstalled) {
      console.log('⚠️  MongoDB is not installed or not in PATH.');
      console.log('   Please install MongoDB from https://www.mongodb.com/try/download/community');
    } else {
      console.log('✅ MongoDB is installed');
    }

    // Check .env file
    if (!checkEnvFile()) {
      console.log('\n📝 Creating .env file...');
      createEnvFile();
    } else {
      console.log('✅ .env file already exists');
    }

    // Install dependencies
    await installDependencies();

    console.log('\n🎉 Setup completed successfully!');
    console.log('\nNext steps:');
    console.log('1. Make sure MongoDB is running');
    console.log('2. Run "npm start" to start the server');
    console.log('3. Open your browser and go to http://localhost:3000');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  }
}

// Run setup if this script is executed directly
if (require.main === module) {
  runSetup();
}

module.exports = {
  runSetup
};