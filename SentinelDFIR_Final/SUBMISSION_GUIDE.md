# SentinelDFIR - Hackathon Submission Guide 🏆

Congratulations! You have a production-grade autonomous DFIR agent. To win the "FIND EVIL!" hackathon, follow these final steps:

## 1. Final Integration (The 10%)
- **Anthropic API**: Create a `.env` file in the `backend/` folder and add your key:
  ```
  ANTHROPIC_API_KEY=your_sk_key_here
  ```
- **Live Tools**: When running on a SIFT workstation, the `mcp-server/server.py` will automatically attempt to call `PECmd.exe`, `rip.exe`, and `evtx_dump.exe`. Ensure these are in your system PATH.

## 2. Mandatory Submission Artifacts
As per the rules, your submission must include:

### A. Agent Execution Logs (Session Replay)
1. Run a full triage: Click "Start New Triage" in the UI.
2. Go to the "Session Replay" tab.
3. Take a screenshot of the audit trail.
4. Export the `sentinel_sessions.db` file as part of your GitHub repo.

### B. Self-Correction Demo (The "Winning" Video)
1. Record a screen capture (max 5 mins).
2. Show the **"Live Reasoning Analysis"** panel.
3. Highlight the moment the **Verification Agent** challenges a finding (the emerald-bordered box).
4. Explain how the confidence score dropped (Self-Correction) and how the agent re-evaluated.

### C. Technical Architecture Report
- **Framework**: Model Context Protocol (MCP).
- **Orchestration**: LangGraph (Stateful Agent Graph).
- **Core Feature**: Autonomous Verification Loop (Hallucination Prevention).
- **Safety**: Structured MCP tools prevent raw shell access and evidence spoliation.

## 3. Recommended Winning Description
> "SentinelDFIR is an autonomous Incident Response platform that bridges the gap between LLM reasoning and forensic integrity. Using the Model Context Protocol, it automates the triage of Windows artifacts on SIFT workstations while maintaining an immutable audit trail. Unlike generic chatbots, SentinelDFIR employs a dedicated Verification Agent that proactively challenges findings and self-corrects based on multi-source evidence correlation."

---
**Good luck at the finish line!**
