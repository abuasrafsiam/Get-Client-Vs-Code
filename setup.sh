#!/bin/bash

# GetClient Development Setup Script
# Run this to set up the entire development environment

echo "🚀 GetClient Development Environment Setup"
echo "=========================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check Node.js
echo "Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not found. Please install Node.js 16+${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js $(node -v)${NC}"

# Check npm
echo "Checking npm installation..."
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm not found${NC}"
    exit 1
fi
echo -e "${GREEN}✓ npm $(npm -v)${NC}"

# Backend Setup
echo ""
echo "📦 Setting up Backend..."
cd backend
cp .env.example .env
echo "✓ Backend environment file created"
echo "  ⚠️  Update .env with your Supabase credentials"

npm install
echo -e "${GREEN}✓ Backend dependencies installed${NC}"

cd ..

# Mobile Setup
echo ""
echo "📱 Setting up Mobile App..."
cd mobile
cp .env.example .env.local
echo "✓ Mobile environment file created"
echo "  ⚠️  Update .env.local with your server URL"

npm install
echo -e "${GREEN}✓ Mobile dependencies installed${NC}"

cd ..

echo ""
echo -e "${GREEN}✅ Setup Complete!${NC}"
echo ""
echo "📋 Next Steps:"
echo "1. Update backend/.env with Supabase credentials"
echo "2. Update mobile/.env.local with API base URL"
echo "3. Deploy database schema via Supabase SQL Editor"
echo "4. Run backend: cd backend && npm run dev"
echo "5. Run mobile: cd mobile && npm start"
echo ""
echo "📚 Documentation:"
echo "- Backend API: See backend/README.md"
echo "- Mobile App: See mobile/README.md"
echo "- Deployment: See DEPLOYMENT.md"
echo "- Database: See DATABASE_SETUP.md"
