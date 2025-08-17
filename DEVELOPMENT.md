# Aviator Predictor Development Guide

This guide will help you set up and run the Aviator Predictor project on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v14 or higher)
- MongoDB
- Git (optional, for cloning the repository)

## Step-by-Step Setup

### 1. Install Node.js

1. Visit [nodejs.org](https://nodejs.org/)
2. Download the LTS version for your operating system
3. Run the installer and follow the setup wizard
4. Verify installation by opening a terminal/command prompt and running:
   ```bash
   node --version
   npm --version
   ```

### 2. Install MongoDB

#### Windows:
1. Visit [MongoDB Download Center](https://www.mongodb.com/try/download/community)
2. Download MongoDB Community Server
3. Run the installer with default settings
4. Install MongoDB Compass (optional GUI tool)

#### macOS (using Homebrew):
```bash
brew tap mongodb/brew
brew install mongodb-community
```

#### Ubuntu/Debian:
```bash
sudo apt update
sudo apt install mongodb
```

### 3. Start MongoDB

#### Windows:
1. MongoDB should start automatically as a service
2. If not, start it manually:
   - Open Services (services.msc)
   - Find MongoDB service
   - Right-click and select "Start"

#### macOS/Linux:
```bash
sudo systemctl start mongod
# or
mongod --fork --logpath /var/log/mongodb/mongod.log
```

### 4. Get the Project Files

#### Option 1: Clone the repository (if using Git):
```bash
git clone <repository-url>
cd aviator-predictor
```

#### Option 2: Download the project files
1. Download the project files to a folder named `aviator-predictor`
2. Extract the files if needed

### 5. Install Dependencies

Open a terminal/command prompt in the project directory and run:
```bash
npm install
```

This will install all required dependencies listed in package.json.

### 6. Set Up Environment Variables

Create a `.env` file in the root directory with the following content:
```env
PORT=3000
JWT_SECRET=your_jwt_secret_here
MONGODB_URI=mongodb://localhost:27017/aviatorpredictor
```

### 7. Run the Application

#### Development Mode:
```bash
npm run dev
```

#### Production Mode:
```bash
npm start
```

#### Using the Start Scripts:
- **Windows**: Double-click `start.bat` or run `start.bat` in command prompt
- **macOS/Linux**: Run `./start.sh` in terminal

### 8. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## Troubleshooting

### Common Issues and Solutions

#### 1. "EADDRINUSE" Error
This means port 3000 is already in use:
- Change the PORT in `.env` to a different number (e.g., 3001)
- Or stop the process using port 3000:
  ```bash
  # Windows
  netstat -ano | findstr :3000
  taskkill /PID <PID> /F
  
  # macOS/Linux
  lsof -i :3000
  kill -9 <PID>
  ```

#### 2. "MongoNetworkError" Connection Issues
- Ensure MongoDB is running
- Check that the MongoDB URI in `.env` is correct
- Verify MongoDB is listening on the correct port (default 27017)

#### 3. "MODULE_NOT_FOUND" Error
- Run `npm install` again
- Check that all dependencies are listed in package.json

#### 4. Blank Page or "Unable to Connect" in Browser
- Ensure the Node.js server is running
- Check browser console for errors (F12)
- Verify there are no firewall issues blocking port 3000

### Testing the Application

Run the test suite to verify all components work:
```bash
npm test
```

### Running the Setup Script

The setup script can help diagnose issues:
```bash
npm run setup
```

## Project Structure

```
aviator-predictor/
├── index.html          # Main HTML file
├── styles.css          # Styling for the application
├── script.js           # Frontend JavaScript functionality
├── server.js           # Backend server with API endpoints
├── bettingApps.js      # Betting app integration module
├── package.json        # Project dependencies and scripts
├── .env                # Environment variables
├── .gitignore          # Git ignore file
├── setup.js            # Automated setup script
├── test.js             # Test suite
├── start.bat           # Windows start script
├── start.sh            # Unix/Linux start script
├── README.md           # Project documentation
└── DEVELOPMENT.md      # This file
```

## Development Workflow

1. Make changes to the code
2. Save files (nodemon will automatically restart the server in dev mode)
3. Refresh the browser to see changes
4. Check the terminal for any errors

## API Endpoints

### Authentication
- `POST /api/auth` - Authenticate user with username and phone number

### Predictions
- `GET /api/predict` - Get next game prediction (requires authentication)

### Betting Apps
- `GET /api/betting-apps` - Get connected betting apps (requires authentication)
- `POST /api/betting-apps/connect` - Connect to a betting app
- `POST /api/betting-apps/disconnect` - Disconnect from a betting app
- `GET /api/betting-apps/:appName/balance` - Get app balance
- `POST /api/betting-apps/:appName/bet` - Place a bet
- `GET /api/betting-apps/:appName/history` - Get betting history

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a pull request

## Need Help?

If you're still having issues:
1. Check the browser console for errors (F12)
2. Check the terminal where the server is running for error messages
3. Verify all prerequisites are installed and running
4. Ensure no other applications are using the required ports