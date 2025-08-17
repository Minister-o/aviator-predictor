@echo off
echo Starting Aviator Predictor...

echo.
echo Step 1: Checking if MongoDB is installed...
mongod --version >nul 2>&1
if %errorlevel% == 0 (
    echo ✅ MongoDB is installed
) else (
    echo ⚠️  MongoDB is not installed or not in PATH
    echo    Please install MongoDB from https://www.mongodb.com/try/download/community
    echo    Or start MongoDB manually before running this script
    echo.
    pause
    exit /b
)

echo.
echo Step 2: Starting MongoDB in background...
start "MongoDB" cmd /c "mongod --dbpath .\data\db --port 27017 || echo MongoDB failed to start. Please start it manually. && pause"

echo.
echo Step 3: Waiting for MongoDB to start...
timeout /t 5 /nobreak >nul

echo.
echo Step 4: Starting Aviator Predictor server...
npm start

echo.
echo Press any key to exit...
pause >nul