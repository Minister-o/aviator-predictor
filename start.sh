#!/bin/bash

echo "Starting Aviator Predictor..."

echo ""
echo "Step 1: Checking if MongoDB is installed..."
if command -v mongod &> /dev/null
then
    echo "✅ MongoDB is installed"
else
    echo "⚠️  MongoDB is not installed"
    echo "   Please install MongoDB using your package manager or from https://www.mongodb.com/try/download/community"
    exit 1
fi

echo ""
echo "Step 2: Checking if Node.js is installed..."
if command -v node &> /dev/null
then
    echo "✅ Node.js is installed"
else
    echo "⚠️  Node.js is not installed"
    echo "   Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo ""
echo "Step 3: Creating data directory if it doesn't exist..."
mkdir -p ./data/db

echo ""
echo "Step 4: Starting MongoDB in background..."
mongod --dbpath ./data/db --port 27017 &

# Store the MongoDB process ID
MONGO_PID=$!

# Give MongoDB time to start
sleep 3

echo ""
echo "Step 5: Starting Aviator Predictor server..."
npm start

# Kill MongoDB when the server stops
trap "kill $MONGO_PID" EXIT

echo ""
echo "Press Ctrl+C to stop the servers..."
wait