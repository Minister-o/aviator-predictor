# Aviator Predictor

A real-time aviator game predictor that connects to betting apps and provides predictions based on user submissions.

## Features

- User authentication with username and phone number
- Real-time aviator game predictions
- Integration with popular betting platforms
- Confidence-based prediction algorithm
- Real-time multiplier tracking
- Responsive web interface

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose (or in-memory for development)
- **Real-time Communication**: Socket.IO
- **Authentication**: JWT (JSON Web Tokens)

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v14 or higher)
- MongoDB (optional, in-memory version included)

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd aviator-predictor
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env` file in the root directory with the following variables:
   ```env
   PORT=3000
   JWT_SECRET=your_jwt_secret_here
   NODE_ENV=development
   ```

## Usage

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Or start the production server:
   ```bash
   npm start
   ```

3. Open your browser and navigate to `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth` - Authenticate user with username and phone number

### Predictions
- `GET /api/predict` - Get next game prediction (requires authentication)

### Betting Apps
- `GET /api/betting-apps` - Get connected betting apps (requires authentication)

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
├── setup.js            # Automated setup script
├── test.js             # Test suite
├── render.yaml         # Render deployment configuration
├── .gitignore          # Git ignore file
├── .dockerignore       # Docker ignore file
└── README.md           # Project documentation
```

## How It Works

1. **User Authentication**: Users connect by providing their username and phone number
2. **Real-time Connection**: Upon authentication, a Socket.IO connection is established for real-time updates
3. **Prediction Algorithm**: The system generates predictions based on game patterns and historical data
4. **Betting App Integration**: Connects to popular betting platforms to provide integrated experience
5. **Real-time Updates**: Game multipliers and predictions are updated in real-time

## Deployment

### Deploy to Render

1. Create a Render account at [render.com](https://render.com)
2. Connect your Git repository (GitHub, GitLab, etc.)
3. Create a new Web Service
4. Configure with:
   - Build command: `npm install`
   - Start command: `npm start`
5. Add environment variables in Render dashboard:
   ```
   PORT=3000
   JWT_SECRET=your_secure_secret_key
   NODE_ENV=production
   ```
6. Deploy and get your URL!

### Deploy to Other Platforms

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions on deploying to:
- Heroku
- Vercel
- DigitalOcean
- And other platforms

## Troubleshooting

### Common Connection Issues

1. **"Unable to connect" error**
   - Make sure the server is running (`npm start` or `npm run dev`)
   - Check that port 3000 is not being used by another application
   - Check browser console for specific error messages

2. **Server won't start**
   - Ensure Node.js is installed (`node --version`)
   - Check that all dependencies are installed (`npm install`)

3. **Authentication failures**
   - Make sure you're entering both username and phone number
   - Check that the server is running and accessible

4. **Real-time updates not working**
   - Ensure you're using a modern browser that supports WebSocket
   - Check that port 3000 is not blocked by firewall

### Running the Setup Script

To automatically check requirements and set up the project:
```bash
npm run setup
```

### Running Tests

To verify that all components are working:
```bash
npm test
```

## Security

- User data is stored securely in memory (or MongoDB for production)
- Authentication is handled via JWT tokens
- API endpoints are protected with authentication middleware

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a pull request

## License

This project is licensed under the MIT License.

## Disclaimer

This application is for entertainment purposes only. Gambling can be addictive and may result in financial loss. Please gamble responsibly.