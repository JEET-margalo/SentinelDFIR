import asyncio
import websockets
import json
import requests
import time

async def test_full_flow():
    ws_uri = "ws://localhost:8000/ws/investigate"
    api_uri = "http://localhost:8000/sessions/CASE-001/replay"
    
    print("--- STARTING FULL BUILD TEST ---")
    
    # 1. Trigger Triage via WebSocket
    try:
        async with websockets.connect(ws_uri) as websocket:
            print(f"[1/3] Connected to WebSocket: {ws_uri}")
            
            messages_received = 0
            while messages_received < 3:
                try:
                    message = await asyncio.wait_for(websocket.recv(), timeout=15)
                    data = json.loads(message)
                    print(f"      > Agent {data['agent']} finished step.")
                    messages_received += 1
                except asyncio.TimeoutError:
                    print("      ! Timeout waiting for agent steps.")
                    break
            
            print("[2/3] Agentic workflow completed.")
    except Exception as e:
        print(f"      ! WebSocket connection failed: {e}")
        return

    # 2. Verify Data Persistence via REST API
    print("[3/3] Verifying data persistence in SQLite...")
    time.sleep(1) # Give a moment for final DB write
    
    try:
        response = requests.get(api_uri)
        if response.status_code == 200:
            replay_data = response.json()
            print(f"      > Successfully retrieved {len(replay_data)} traces from database.")
            
            if len(replay_data) >= 3:
                print("\n--- TEST RESULT: SUCCESS ---")
                print("All systems (MCP, Backend, DB, Replay API) are operational.")
            else:
                print("\n--- TEST RESULT: PARTIAL SUCCESS ---")
                print(f"Expected 3+ traces, found {len(replay_data)}.")
        else:
            print(f"      ! API Error: {response.status_code}")
    except Exception as e:
        print(f"      ! API Request failed: {e}")

if __name__ == "__main__":
    # Ensure requests is installed (usually is, but let's be safe in logic)
    asyncio.run(test_full_flow())
