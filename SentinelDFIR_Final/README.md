# SentinelDFIR

Autonomous, self-correcting Incident Response platform for the "FIND EVIL!" hackathon.

## Structure
- `/mcp-server`: Python-based Model Context Protocol server for SIFT tools.
- `/backend`: FastAPI + LangGraph orchestration layer.
- `/frontend`: Next.js + Tailwind CSS SOC-style dashboard.

## Setup
1. **MCP Server**:
   ```bash
   cd mcp-server
   pip install -r requirements.txt
   python server.py
   ```
2. **Backend**:
   ```bash
   cd backend
   pip install -r requirements.txt
   python main.py
   ```
3. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Note on Claude API Key
The system is designed to use Claude 3.5 Sonnet. To run the full agentic workflow, add your `ANTHROPIC_API_KEY` to `backend/.env`. The system currently runs in **MOCK MODE** for development without a key.
