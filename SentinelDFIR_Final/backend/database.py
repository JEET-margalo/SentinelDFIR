import sqlite3
import json
from datetime import datetime
from typing import List, Optional

DB_PATH = "sentinel_sessions.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Cases Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS cases (
            id TEXT PRIMARY KEY,
            name TEXT,
            status TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Agent Traces Table (For Replay)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS traces (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            case_id TEXT,
            agent_name TEXT,
            action TEXT,
            tool_used TEXT,
            findings TEXT,
            confidence_before REAL,
            confidence_after REAL,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (case_id) REFERENCES cases (id)
        )
    ''')
    
    conn.commit()
    conn.close()

def log_trace(case_id: str, agent_name: str, action: str, tool_used: str, findings: dict, conf_before: float, conf_after: float):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO traces (case_id, agent_name, action, tool_used, findings, confidence_before, confidence_after)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', (case_id, agent_name, action, tool_used, json.dumps(findings), conf_before, conf_after))
    conn.commit()
    conn.close()

def get_session_replay(case_id: str):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM traces WHERE case_id = ? ORDER BY timestamp ASC', (case_id,))
    rows = cursor.fetchall()
    conn.close()
    return rows

if __name__ == "__main__":
    init_db()
    print("Database initialized successfully.")
