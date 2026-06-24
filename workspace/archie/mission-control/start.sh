#!/bin/bash

# Archie Mission Control Launcher

echo "🔧 Archie Mission Control 🔧"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Check if port 3000 is in use
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⚠️  Port 3000 is already in use"
    echo "   Killing existing process..."
    lsof -ti:3000 | xargs kill -9 2>/dev/null
    sleep 1
fi

# Start server
echo "Starting Mission Control..."
echo "Dashboard: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop"
echo ""

npm start
