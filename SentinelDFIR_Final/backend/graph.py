import os
from typing import TypedDict, List, Annotated
from langgraph.graph import StateGraph, END
from database import log_trace
from langchain_anthropic import ChatAnthropic
from langchain_core.messages import HumanMessage, SystemMessage
from dotenv import load_dotenv

load_dotenv()

class AgentState(TypedDict):
    case_id: str
    objective: str
    findings: List[dict]
    confidence: float
    history: List[str]
    current_agent: str

# Initialize LLM if API key is present
llm = None
if os.getenv("ANTHROPIC_API_KEY"):
    llm = ChatAnthropic(model="claude-3-5-sonnet-20240620", temperature=0)

def get_llm_decision(prompt: str, system_prompt: str):
    if not llm:
        return None # Fallback to mock logic
    
    messages = [
        SystemMessage(content=system_prompt),
        HumanMessage(content=prompt)
    ]
    response = llm.invoke(messages)
    return response.content

def orchestrator_node(state: AgentState):
    print("--- ORCHESTRATOR ---")
    conf_before = state["confidence"]
    
    # In a real scenario, we'd call the LLM here
    # decision = get_llm_decision(str(state), "You are the SentinelDFIR Orchestrator...")
    
    new_finding = {"type": "initial", "message": "Suspicious powershell found in Prefetch"}
    state["findings"].append(new_finding)
    state["confidence"] = 0.5
    state["current_agent"] = "disk_agent"
    state["history"].append("Orchestrator identified initial suspicious activity.")
    
    log_trace(state["case_id"], "orchestrator", "triage_initial", "get_prefetch_summary", new_finding, conf_before, state["confidence"])
    return state

def disk_agent_node(state: AgentState):
    print("--- DISK AGENT ---")
    conf_before = state["confidence"]
    new_finding = {"type": "disk", "source": "Registry", "data": "Run key found pointing to temp.exe"}
    state["findings"].append(new_finding)
    state["confidence"] = 0.7
    state["current_agent"] = "verification_agent"
    state["history"].append("Disk agent confirmed persistence in Registry.")
    
    log_trace(state["case_id"], "disk_agent", "query_persistence", "get_registry_persistence", new_finding, conf_before, state["confidence"])
    return state

def verification_agent_node(state: AgentState):
    print("--- VERIFICATION AGENT ---")
    conf_before = state["confidence"]
    
    # Example of how LLM-based verification would look:
    # prompt = f"Analyze these findings for contradictions: {state['findings']}"
    # decision = get_llm_decision(prompt, "You are the Verification Agent. Challenge all findings.")
    
    new_finding = {"type": "verification", "message": "Contradication found: temp.exe hash is known clean."}
    state["findings"].append(new_finding)
    state["confidence"] = 0.3
    state["history"].append("Verification agent challenged the finding based on clean hash.")
    
    log_trace(state["case_id"], "verification_agent", "challenge_finding", "verify_hash", new_finding, conf_before, state["confidence"])
    return state

def should_continue(state: AgentState):
    if state["confidence"] < 0.4:
        return "re-evaluate"
    return "end"

workflow = StateGraph(AgentState)
workflow.add_node("orchestrator", orchestrator_node)
workflow.add_node("disk_agent", disk_agent_node)
workflow.add_node("verification_agent", verification_agent_node)

workflow.set_entry_point("orchestrator")
workflow.add_edge("orchestrator", "disk_agent")
workflow.add_edge("disk_agent", "verification_agent")

workflow.add_conditional_edges(
    "verification_agent",
    should_continue,
    {
        "re-evaluate": "orchestrator",
        "end": END
    }
)

app_graph = workflow.compile()
