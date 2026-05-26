from mcp.server.fastmcp import FastMCP
import json
import subprocess
import os

# Initialize FastMCP Server
mcp = FastMCP("SentinelDFIR")

@mcp.tool()
def get_prefetch_summary(artifact_path: str) -> str:
    """
    Parses a Windows Prefetch file and returns a structured summary using PECmd.
    """
    if os.path.exists(artifact_path) and artifact_path.lower().endswith('.pf'):
        try:
            # Real SIFT Tool Call
            result = subprocess.run(
                ["PECmd.exe", "-f", artifact_path, "--json", "."], 
                capture_output=True, text=True, check=True
            )
            return result.stdout
        except Exception as e:
            return json.dumps({"error": f"Tool execution failed: {str(e)}", "fallback": "MOCK_DATA"})
    
    # Mock Fallback
    mock_data = {
        "executable": "powershell.exe",
        "run_count": 15,
        "last_run_time": "2026-05-26T10:00:00Z",
        "files_loaded": ["System.Management.Automation.dll", "kernel32.dll"],
        "status": "MOCKED"
    }
    return json.dumps(mock_data, indent=2)

@mcp.tool()
def get_registry_persistence(hive_path: str) -> str:
    """
    Analyzes Registry hives for common persistence mechanisms using RegRipper (rip.exe).
    """
    if os.path.exists(hive_path):
        try:
            # Real SIFT Tool Call (RegRipper)
            result = subprocess.run(
                ["rip.exe", "-r", hive_path, "-p", "runkeys"], 
                capture_output=True, text=True, check=True
            )
            return result.stdout
        except Exception as e:
            return json.dumps({"error": f"RegRipper failed: {str(e)}", "fallback": "MOCK_DATA"})

    mock_data = {
        "persistence_points": [
            {
                "key": "HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run",
                "value": "Updater",
                "data": "C:\\Users\\Public\\updater.exe"
            }
        ],
        "status": "MOCKED"
    }
    return json.dumps(mock_data, indent=2)

@mcp.tool()
def extract_evtx(evtx_path: str) -> str:
    """
    Converts Windows Event Logs (EVTX) to structured JSON using evtx_dump.
    """
    if os.path.exists(evtx_path):
        try:
            result = subprocess.run(
                ["evtx_dump.exe", "--format", "json", evtx_path], 
                capture_output=True, text=True, check=True
            )
            return result.stdout
        except Exception as e:
            return json.dumps({"error": f"evtx_dump failed: {str(e)}", "fallback": "MOCK_DATA"})

    mock_data = {
        "events": [
            {
                "event_id": 4624,
                "timestamp": "2026-05-26T09:45:00Z",
                "description": "An account was successfully logged on."
            }
        ],
        "status": "MOCKED"
    }
    return json.dumps(mock_data, indent=2)

if __name__ == "__main__":
    mcp.run()
