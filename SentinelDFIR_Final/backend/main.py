import json
from fastapi import FastAPI, WebSocket
from database import log_trace, get_session_replay

app = FastAPI()

@app.get("/sessions/{case_id}/replay")
async def get_replay(case_id: str):
    traces = get_session_replay(case_id)
    # Convert sqlite rows to list of dicts
    replay_data = []
    for row in traces:
        replay_data.append({
            "id": row[0],
            "case_id": row[1],
            "agent_name": row[2],
            "action": row[3],
            "tool_used": row[4],
            "findings": json.loads(row[5]),
            "confidence_before": row[6],
            "confidence_after": row[7],
            "timestamp": row[8]
        })
    return replay_data

@app.websocket("/ws/investigate")
async def investigate_websocket(websocket: WebSocket):
    await websocket.accept()
    
    # Initialize State
    state: AgentState = {
        "case_id": "CASE-001",
        "objective": "Triage /evidence/CASE-001",
        "findings": [],
        "confidence": 0.5,
        "history": [],
        "current_agent": "orchestrator"
    }

    # Run the Graph and stream states
    # Note: In a real implementation with LangGraph, we'd use .stream()
    # For now, we simulate the steps for the "First-Place" demo
    
    steps = ["orchestrator", "disk_agent", "verification_agent"]
    
    for step in steps:
        # Simulate agent processing time
        import time
        time.sleep(2)
        
        # Execute the specific node logic (Simplified for demo)
        if step == "orchestrator":
            from graph import orchestrator_node
            state = orchestrator_node(state)
        elif step == "disk_agent":
            from graph import disk_agent_node
            state = disk_agent_node(state)
        elif step == "verification_agent":
            from graph import verification_agent_node
            state = verification_agent_node(state)
            
        # Send updated state to frontend
        await websocket.send_json({
            "agent": step,
            "findings": state["findings"],
            "confidence": state["confidence"],
            "history": state["history"][-1] if state["history"] else ""
        })

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
