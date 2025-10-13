@echo off
REM Peer Coach Setup Script for Windows
REM Mumbai Hacks 2024 - 24 Hour Hackathon

echo 🚀 Setting up Peer Coach - AI Financial Assistant
echo ==================================================

REM Check if Docker is installed
echo [INFO] Checking Docker installation...
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is not installed. Please install Docker Desktop first.
    pause
    exit /b 1
)

docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker Compose is not installed. Please install Docker Compose first.
    pause
    exit /b 1
)
echo [SUCCESS] Docker and Docker Compose are installed

REM Check if Python is installed
echo [INFO] Checking Python installation...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed. Please install Python 3 first.
    pause
    exit /b 1
)
echo [SUCCESS] Python is installed

REM Create environment file
echo [INFO] Setting up environment file...
if not exist .env (
    copy env.example .env
    echo [SUCCESS] Created .env file from template
    echo [WARNING] Please edit .env file with your API keys (optional for demo)
) else (
    echo [WARNING] .env file already exists, skipping creation
)

REM Generate mock data
echo [INFO] Generating mock data...
if exist "scripts\generate_mock_data.py" (
    python scripts\generate_mock_data.py
    echo [SUCCESS] Mock data generated successfully
) else (
    echo [ERROR] Mock data generator not found
    pause
    exit /b 1
)

REM Build and start Docker containers
echo [INFO] Building and starting Docker containers...
docker-compose down 2>nul
docker-compose up --build -d
echo [SUCCESS] Docker containers started

REM Wait for services
echo [INFO] Waiting for services to be ready...
timeout /t 10 /nobreak >nul

REM Test the setup
echo [INFO] Testing the setup...
curl -s http://localhost:8000/ >nul 2>&1
if %errorlevel% equ 0 (
    echo [SUCCESS] Backend API is working
) else (
    echo [WARNING] Backend API may not be ready yet
)

curl -s http://localhost:3000/ >nul 2>&1
if %errorlevel% equ 0 (
    echo [SUCCESS] Frontend is working
) else (
    echo [WARNING] Frontend may not be ready yet
)

REM Show access information
echo.
echo 🎉 Setup Complete! Peer Coach is ready for demo
echo ==============================================
echo.
echo 🌐 Access Points:
echo    Frontend:    http://localhost:3000
echo    Backend API: http://localhost:8000
echo    n8n:         http://localhost:5678
echo    Database:    localhost:5432
echo.
echo 📱 Demo Users:
echo    Ali Ahmed (Gig Worker):  http://localhost:3000/dashboard?user=ali
echo    Priya Sharma (Student):  http://localhost:3000/dashboard?user=priya
echo    Riya Patel (Freelancer): http://localhost:3000/dashboard?user=riya
echo.
echo 📊 Demo Data:
echo    Mock transactions: mock_data\transactions.csv
echo    Google Sheets:     mock_data\google_sheets_import.csv
echo    API examples:      mock_data\sample_api_calls.json
echo.
echo 🔧 Quick Commands:
echo    View logs:         docker-compose logs -f
echo    Stop services:     docker-compose down
echo    Restart:           docker-compose restart
echo    Rebuild:           docker-compose up --build
echo.
echo 📖 Documentation:
echo    README:            README.md
echo    Demo Guide:        DEMO_GUIDE.md
echo.
echo 🚀 Ready to demo! Good luck at the hackathon!
echo.
pause
