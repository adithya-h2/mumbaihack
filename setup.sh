#!/bin/bash

# Peer Coach Setup Script
# Mumbai Hacks 2024 - 24 Hour Hackathon

set -e

echo "🚀 Setting up Peer Coach - AI Financial Assistant"
echo "=================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
check_docker() {
    print_status "Checking Docker installation..."
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    print_success "Docker and Docker Compose are installed"
}

# Check if Python is installed
check_python() {
    print_status "Checking Python installation..."
    if ! command -v python3 &> /dev/null; then
        print_error "Python 3 is not installed. Please install Python 3 first."
        exit 1
    fi
    
    print_success "Python 3 is installed"
}

# Create environment file
setup_env() {
    print_status "Setting up environment file..."
    
    if [ ! -f .env ]; then
        cp env.example .env
        print_success "Created .env file from template"
        print_warning "Please edit .env file with your API keys (optional for demo)"
    else
        print_warning ".env file already exists, skipping creation"
    fi
}

# Generate mock data
generate_mock_data() {
    print_status "Generating mock data..."
    
    if [ -f "scripts/generate_mock_data.py" ]; then
        python3 scripts/generate_mock_data.py
        print_success "Mock data generated successfully"
    else
        print_error "Mock data generator not found"
        exit 1
    fi
}

# Build and start Docker containers
start_services() {
    print_status "Building and starting Docker containers..."
    
    # Stop any existing containers
    docker-compose down 2>/dev/null || true
    
    # Build and start services
    docker-compose up --build -d
    
    print_success "Docker containers started"
}

# Wait for services to be ready
wait_for_services() {
    print_status "Waiting for services to be ready..."
    
    # Wait for backend
    print_status "Waiting for backend (http://localhost:8000)..."
    for i in {1..30}; do
        if curl -s http://localhost:8000/ > /dev/null 2>&1; then
            print_success "Backend is ready"
            break
        fi
        sleep 2
    done
    
    # Wait for frontend
    print_status "Waiting for frontend (http://localhost:3000)..."
    for i in {1..30}; do
        if curl -s http://localhost:3000/ > /dev/null 2>&1; then
            print_success "Frontend is ready"
            break
        fi
        sleep 2
    done
    
    # Wait for n8n
    print_status "Waiting for n8n (http://localhost:5678)..."
    for i in {1..30}; do
        if curl -s http://localhost:5678/ > /dev/null 2>&1; then
            print_success "n8n is ready"
            break
        fi
        sleep 2
    done
}

# Test the setup
test_setup() {
    print_status "Testing the setup..."
    
    # Test backend API
    if curl -s http://localhost:8000/ | grep -q "Peer Coach API"; then
        print_success "Backend API is working"
    else
        print_error "Backend API is not responding"
    fi
    
    # Test frontend
    if curl -s http://localhost:3000/ | grep -q "Peer Coach"; then
        print_success "Frontend is working"
    else
        print_error "Frontend is not responding"
    fi
}

# Show access information
show_access_info() {
    echo ""
    echo "🎉 Setup Complete! Peer Coach is ready for demo"
    echo "=============================================="
    echo ""
    echo "🌐 Access Points:"
    echo "   Frontend:    http://localhost:3000"
    echo "   Backend API: http://localhost:8000"
    echo "   n8n:         http://localhost:5678"
    echo "   Database:    localhost:5432"
    echo ""
    echo "📱 Demo Users:"
    echo "   Ali Ahmed (Gig Worker):  http://localhost:3000/dashboard?user=ali"
    echo "   Priya Sharma (Student):  http://localhost:3000/dashboard?user=priya"
    echo "   Riya Patel (Freelancer): http://localhost:3000/dashboard?user=riya"
    echo ""
    echo "📊 Demo Data:"
    echo "   Mock transactions: mock_data/transactions.csv"
    echo "   Google Sheets:     mock_data/google_sheets_import.csv"
    echo "   API examples:      mock_data/sample_api_calls.json"
    echo ""
    echo "🔧 Quick Commands:"
    echo "   View logs:         docker-compose logs -f"
    echo "   Stop services:     docker-compose down"
    echo "   Restart:           docker-compose restart"
    echo "   Rebuild:           docker-compose up --build"
    echo ""
    echo "📖 Documentation:"
    echo "   README:            README.md"
    echo "   Demo Guide:        DEMO_GUIDE.md"
    echo ""
    echo "🚀 Ready to demo! Good luck at the hackathon!"
}

# Main execution
main() {
    echo "Starting Peer Coach setup..."
    echo ""
    
    check_docker
    check_python
    setup_env
    generate_mock_data
    start_services
    wait_for_services
    test_setup
    show_access_info
}

# Run main function
main "$@"
