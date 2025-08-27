#!/bin/bash

# Simple Docker deployment script for Stock Price AI Agent

echo "🐳 Deploying Stock Agent..."

# Stop and remove existing container if it exists
if docker ps -a | grep -q "stock-agent"; then
    echo "🛑 Stopping and removing existing container..."
    docker stop stock-agent 2>/dev/null || true
    docker rm stock-agent 2>/dev/null || true
fi

# Remove existing image if it exists
if docker images | grep -q "stock-agent"; then
    echo "🗑️  Removing existing image..."
    docker rmi stock-agent 2>/dev/null || true
fi

# Build and run
echo "🔨 Building image..."
docker build -t stock-agent .

echo "🚀 Starting container..."
docker run -d --name stock-agent -p 3001:3001 stock-agent

echo "✅ Stock Agent deployed successfully!"
echo "📡 API available at: http://localhost:3001"
echo "🔍 Test: curl http://localhost:3001/health"
