"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Shield, 
  Terminal, 
  Activity, 
  Database, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronRight,
  Clock,
  Cpu,
  History,
  Play
} from "lucide-react"

import EvidenceGraph from "@/components/EvidenceGraph"

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("dashboard")
  // ... rest of state
  const [isInvestigating, setIsInvestigating] = useState(false)
  const [confidence, setConfidence] = useState(42)
  const [findings, setFindings] = useState<any[]>([])
  const [replayTraces, setReplayTraces] = useState<any[]>([])
  const [logs, setLogs] = useState<any[]>([
    { id: 0, time: "12:45:00", msg: "System standby. Awaiting case initialization.", type: "info" },
  ])

  const fetchReplay = async () => {
    try {
      const response = await fetch("http://localhost:8000/sessions/CASE-001/replay")
      const data = await response.json()
      setReplayTraces(data)
    } catch (error) {
      console.error("Failed to fetch replay data:", error)
    }
  }

  useEffect(() => {
    if (activeTab === "replay") {
      fetchReplay()
    }
  }, [activeTab])

  const startInvestigation = () => {
    // ... (rest of startInvestigation)
    setIsInvestigating(true)
    setLogs(prev => [...prev, { id: Date.now(), time: new Date().toLocaleTimeString(), msg: "Initializing WebSocket connection...", type: "process" }])
    
    const socket = new WebSocket("ws://localhost:8000/ws/investigate")

    socket.onopen = () => {
      setLogs(prev => [...prev, { id: Date.now(), time: new Date().toLocaleTimeString(), msg: "CONNECTED TO ORCHESTRATOR", type: "info" }])
    }

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data)
      
      if (data.history) {
        setLogs(prev => [...prev, { 
          id: Date.now(), 
          time: new Date().toLocaleTimeString(), 
          msg: `[${data.agent.toUpperCase()}] ${data.history}`, 
          type: data.agent === "verification_agent" ? "alert" : "process" 
        }])
      }

      if (data.confidence !== undefined) {
        setConfidence(Math.round(data.confidence * 100))
      }

      if (data.findings) {
        setFindings(data.findings)
      }
    }

    socket.onclose = () => {
      setIsInvestigating(false)
      setLogs(prev => [...prev, { id: Date.now(), time: new Date().toLocaleTimeString(), msg: "Investigation stream closed.", type: "info" }])
    }
  }

  return (
    <main className="flex-1 flex flex-col h-full bg-slate-950 overflow-hidden">
      {/* Top Header */}
      <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-slate-950/80 backdrop-blur-sm z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.1)]">
            <Shield className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight neon-text">SentinelDFIR</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-semibold">Autonomous IR Platform</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <button 
            onClick={startInvestigation}
            disabled={isInvestigating}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
              isInvestigating 
              ? "bg-slate-800 text-slate-500 cursor-not-allowed" 
              : "bg-cyan-500/10 text-cyan-400 border border-cyan-500/50 hover:bg-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]"
            }`}
          >
            {isInvestigating ? "Triage in Progress..." : "Start New Triage"}
          </button>
          <div className="h-8 w-[1px] bg-slate-800"></div>
          <div className="text-right">
            <p className="text-xs font-mono text-slate-400">CASE_ID: 001-ALPHA</p>
            <p className="text-[10px] text-slate-600 uppercase tracking-widest">Active Investigation</p>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <div className="flex-1 grid grid-cols-12 gap-4 p-4 overflow-hidden">
        
        {/* Left Stats & Navigation */}
        <aside className="col-span-2 flex flex-col gap-4">
          <div className="glass-card p-4 rounded-xl flex flex-col gap-4">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2">Status</h3>
            <div className="space-y-4 mt-2">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-400">Confidence</span>
                  <span className="text-cyan-400 font-mono">{confidence}%</span>
                </div>
                <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${confidence}%` }}
                    className="h-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.5)]"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-300 p-2 bg-slate-900/50 rounded-lg border border-slate-800">
                <AlertTriangle className={`w-4 h-4 ${findings.length > 0 ? "text-amber-500" : "text-slate-600"}`} />
                <span>{findings.length} Active Findings</span>
              </div>
            </div>
          </div>
... (rest of the component)

          <nav className="flex flex-col gap-1">
            {[
              { id: 'dashboard', icon: Activity, label: 'Triage Overview' },
              { id: 'replay', icon: History, label: 'Session Replay' },
              { id: 'timeline', icon: Clock, label: 'Attack Timeline' },
              { id: 'graph', icon: Database, label: 'Evidence Map' },
              { id: 'logs', icon: Terminal, label: 'Agent Traces' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-all ${
                  activeTab === item.id 
                  ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" 
                  : "text-slate-500 hover:bg-slate-900/50 hover:text-slate-300"
                }`}
              >
                <item.icon className={`w-4 h-4 ${activeTab === item.id ? "text-cyan-400" : ""}`} />
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Center Canvas */}
        <section className="col-span-7 flex flex-col gap-4">
          <div className="flex-1 glass-card rounded-2xl p-6 relative overflow-hidden group">
            {activeTab === 'dashboard' ? (
              <div className="relative flex flex-col h-full">
                {/* ... existing dashboard content ... */}
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                      <Activity className="w-5 h-5 text-cyan-400" />
                      Live Reasoning Analysis
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">Real-time decision intelligence from Claude 3.5 Sonnet</p>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-[10px] font-mono text-cyan-500/80">
                    AUTO_TRIAGE: ENABLED
                  </div>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                  <AnimatePresence>
                    {findings.map((f, i) => (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`bg-slate-900/80 border border-slate-800 rounded-xl p-4 border-l-4 ${
                          f.type === 'verification' ? 'border-l-emerald-500' : 'border-l-cyan-500'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <Search className="w-4 h-4 text-cyan-400" />
                          <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">{f.type}</span>
                        </div>
                        <p className="text-sm text-slate-300 leading-relaxed">{f.message || f.data}</p>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            ) : activeTab === 'graph' ? (
              <div className="relative flex flex-col h-full">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                      <Database className="w-5 h-5 text-cyan-400" />
                      Evidence Correlation Graph
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">Visualizing relationships between artifacts</p>
                  </div>
                </div>
                <div className="flex-1 min-h-0">
                  <EvidenceGraph />
                </div>
              </div>
            ) : activeTab === 'replay' ? (
              <div className="relative flex flex-col h-full">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                      <History className="w-5 h-5 text-cyan-400" />
                      Session Replay
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">Audit trail of autonomous decisions</p>
                  </div>
                </div>
                
                <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                  {replayTraces.length === 0 ? (
                    <div className="text-center py-20 text-slate-500">
                      <History className="w-12 h-12 mx-auto mb-4 opacity-20" />
                      <p>No recorded sessions found for CASE-001</p>
                    </div>
                  ) : (
                    replayTraces.map((trace, i) => (
                      <motion.div 
                        key={trace.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex gap-4 items-start"
                      >
                        <div className="p-2 bg-slate-800 rounded-lg">
                          <Play className="w-4 h-4 text-cyan-500" />
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{trace.agent_name}</span>
                            <span className="text-[10px] font-mono text-slate-600">{trace.timestamp}</span>
                          </div>
                          <p className="text-sm text-slate-200 mb-2">{trace.action}</p>
                          <div className="flex gap-4 text-[10px] font-mono text-slate-500">
                            <span>TOOL: {trace.tool_used}</span>
                            <span>CONFIDENCE: {Math.round(trace.confidence_before * 100)}% → {Math.round(trace.confidence_after * 100)}%</span>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-600 italic">
                Module {activeTab.toUpperCase()} is under development.
              </div>
            )}
          </div>
        </section>

        {/* Right Logs/Audit */}
        <aside className="col-span-3 flex flex-col gap-4">
          <div className="flex-1 glass-card rounded-2xl flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-800 bg-slate-900/30 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Terminal className="w-4 h-4" />
                Execution Logs
              </h3>
              <div className="w-2 h-2 bg-cyan-500 rounded-full animate-ping"></div>
            </div>
            <div className="flex-1 p-4 font-mono text-[10px] overflow-y-auto bg-slate-950/50">
              <div className="space-y-2 text-slate-500">
                {logs.map((log) => (
                  <div key={log.id} className="flex gap-3 hover:bg-slate-900/50 p-1 rounded group transition-colors">
                    <span className="text-slate-700 shrink-0">[{log.time}]</span>
                    <span className={`
                      ${log.type === 'alert' ? 'text-rose-500 font-bold' : ''}
                      ${log.type === 'process' ? 'text-cyan-400' : ''}
                      ${log.type === 'info' ? 'text-slate-400' : ''}
                    `}>
                      {log.msg}
                    </span>
                  </div>
                ))}
                <div className="flex gap-2 text-cyan-500 animate-pulse mt-4">
                  <span>&gt;</span>
                  <span className="w-2 h-4 bg-cyan-500"></span>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-4 h-48">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2 mb-4">Evidence Health</h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Integrity', val: 'SECURE' },
                { label: 'Spoliation', val: '0%' },
                { label: 'Chain', val: 'VERIFIED' },
                { label: 'Logs', val: 'SYNCED' }
              ].map(stat => (
                <div key={stat.label} className="p-2 bg-slate-900/80 border border-slate-800 rounded-lg text-center">
                  <p className="text-[9px] text-slate-600 uppercase">{stat.label}</p>
                  <p className="text-[11px] font-mono text-cyan-400 mt-1">{stat.val}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>

      </div>
      
      {/* Bottom Status Bar */}
      <footer className="h-8 border-t border-slate-900 bg-slate-950 px-4 flex items-center justify-between text-[10px] text-slate-600 font-mono">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div> MCP_SERVER:CONNECTED</span>
          <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div> CLAUDE_AGENT:ACTIVE</span>
          <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div> SIFT_WORKSTATION:READY</span>
        </div>
        <div>SENTINEL_DFIR_V1.0.0_ALPHA</div>
      </footer>
    </main>
  )
}
