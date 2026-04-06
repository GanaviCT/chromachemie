#!/bin/bash
echo "🚀 Starting Chromachemie Backend (FastAPI)..."
export PYTHONPATH=$PYTHONPATH:.
./venv/bin/python3 -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
