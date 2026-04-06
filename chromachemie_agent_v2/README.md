# Chromachemie AI Agent POC v2 — Enterprise Dashboard

A high-performance, AI-driven procurement optimization system. This POC migrates the original Streamlit prototype to a professional **FastAPI + React (Vite)** full-stack architecture with a premium glassmorphic UI.

## 🌟 Premium Features
- **Dual-Theme Intelligence**: Seamless switching between Ultra-Dark and Premium-Light modes.
- **AI PO Validation**: 40-parameter extraction using Local Ollama (Llama 3.2).
- **Customs Integrity Portal**: Categorized document checklists for pharma compliance.
- **Procurement Strategy Hub**: 
  - **Discovery Agent**: Rank suppliers for rare chemicals.
  - **3-Way Reconciliation**: Automated matching of PO vs. GRN vs. Invoice.
- **Glassmorphic UI**: High-fidelity cards, immersive gradients, and fluid micro-animations.

---

## 🚀 Separate Runnables (Start Guide)

This project is split into two independent but connected services.

### 1. Backend (Python/FastAPI)
Powered by FastAPI and SQLAlchemy.
- **Directory**: `/backend`
- **Port**: 8000
- **Run Command**:
  ```bash
  ./run_backend.sh
  ```
  *Or manually:* `export PYTHONPATH=$PYTHONPATH:. && ./venv/bin/python3.14 -m uvicorn backend.main:app --reload --port 8000`

### 2. Frontend (React/Vite)
Powered by React, TypeScript, and Tailwind CSS.
- **Directory**: `/frontend`
- **Port**: 5173 (Proxying to 8000)
- **Run Command**:
  ```bash
  ./run_frontend.sh
  ```
  *Or manually:* `cd frontend && npm run dev`

### 3. Integrated Mode (One Command)
If you have `concurrently` installed (run `npm install` in root), you can start both services together:
```bash
npm run dev
```

---

## 🛠️ Requirements & Setup
1. **Ollama**: Ensure Ollama is running locally with the `llama3.2` model.
   - `ollama run llama3.2`
2. **Dependencies**: 
   - Backend: `pip install -r backend/requirements.txt`
   - Frontend: `cd frontend && npm install`
3. **Database**: The system uses SQLite (`backend/data/poc_database.db`). To reset or seed data, run:
   ```bash
   npm run init-db
   ```

---

## 📂 Project Structure
- `backend/agents/`: AI logic for extraction, validation, and reconciliation.
- `backend/database/`: SQLAlchemy models and SQLite connection logic.
- `frontend/src/components/`: Premium React modules (ValidatePO, ProcurementHub, etc.).
- `frontend/src/index.css`: The "Premium Theme" system using CSS variables.
