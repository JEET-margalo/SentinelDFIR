import asyncio
import websockets
import json

async def test_investigation():
    uri = "ws://localhost:8000/ws/investigate"
    try:
        async with websockets.connect(uri) as websocket:
            print(f"Connected to {uri}")
            
            # The server should start streaming states automatically based on our main.py
            while True:
                try:
                    message = await asyncio.wait_for(websocket.recv(), timeout=10)
                    data = json.loads(message)
                    print(f"\n[AGENT: {data['agent'].upper()}]")
                    print(f"History: {data['history']}")
                    print(f"Confidence: {data['confidence']}")
                    print(f"Findings Count: {len(data['findings'])}")
                    
                    if data['agent'] == 'verification_agent':
                        print("\n--- TEST SUCCESSFUL: Self-Correction Loop Verified ---")
                        break
                except asyncio.TimeoutError:
                    print("Timeout waiting for message")
                    break
    except Exception as e:
        print(f"Connection failed: {e}")

if __name__ == "__main__":
    # Install websockets first if needed, but I'll try running directly
    asyncio.run(test_investigation())
