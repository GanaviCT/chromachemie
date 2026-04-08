#!/bin/bash
# Chromachemie AI Platform — On-Premise Installer
# NFR-02: On-Premise Deployment Script
# Usage: chmod +x install.sh && ./install.sh

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo ""
echo "╔══════════════════════════════════════════════════════╗"
echo "║      CHROMACHEMIE AI PLATFORM — INSTALLER v2.0       ║"
echo "╚══════════════════════════════════════════════════════╝"
echo ""

# Check Docker
if ! command -v docker &> /dev/null; then
  echo "${YELLOW}Docker not found. Please install Docker Desktop from https://www.docker.com/get-started${NC}"
  exit 1
fi

if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
  echo "${YELLOW}Docker Compose not found. Please update Docker to a version with Compose v2.${NC}"
  exit 1
fi

echo "${GREEN}✓ Docker detected${NC}"
echo ""
echo "Starting Chromachemie AI Platform..."
echo ""

docker compose up --build -d

echo ""
echo "${GREEN}╔══════════════════════════════════════════════════════╗"
echo "║           PLATFORM STARTED SUCCESSFULLY                ║"
echo "╠══════════════════════════════════════════════════════╣"
echo "║  Frontend UI  →  http://localhost:5173               ║"
echo "║  Backend API  →  http://localhost:8000               ║"
echo "║  API Docs     →  http://localhost:8000/docs          ║"
echo "╚══════════════════════════════════════════════════════╝${NC}"
echo ""
echo "To stop the platform: docker compose down"
echo ""
