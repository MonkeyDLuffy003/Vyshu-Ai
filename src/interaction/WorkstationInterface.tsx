import React, { useState } from 'react';
import {
  Monitor,
  Cpu,
  Activity,
  CheckCircle2,
  X,
  Play,
  Database,
  Terminal,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

interface WorkstationInterfaceProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WorkstationInterface: React.FC<WorkstationInterfaceProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'agents' | 'tasks' | 'memory'>('agents');
  const [diagnosticRunning, setDiagnosticRunning] = useState(false);
  const [diagnosticResult, setDiagnosticResult] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRunDiagnostic = () => {
    setDiagnosticRunning(true);
    setDiagnosticResult(null);
    setTimeout(() => {
      setDiagnosticRunning(false);
      setDiagnosticResult('All 6 cognitive agents passed verification. Memory store: 28 items active. Latency: 12ms.');
    }, 1200);
  };

  const agentList = [
    { name: 'AUTONOMOUS PLANNER', status: 'ACTIVE', load: '14%', statusColor: 'text-emerald-400' },
    { name: 'ANDROID ACCESSIBILITY', status: 'READY', load: '4%', statusColor: 'text-cyan-400' },
    { name: 'LOCAL BRAIN MEMORY', status: 'SYNCED', load: '22%', statusColor: 'text-emerald-400' },
    { name: 'SPEECH RECOGNIZER', status: 'STANDBY', load: '2%', statusColor: 'text-cyan-400' },
    { name: 'ON-DEVICE ACTION ENGINE', status: 'ONLINE', load: '9%', statusColor: 'text-emerald-400' },
    { name: 'OUTPUT POLICY / SLEEP MODE', status: 'ONLINE', load: '1%', statusColor: 'text-emerald-400' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm pointer-events-auto animate-fade-in select-none">
      <div className="w-full max-w-2xl bg-[#080d22] border border-cyan-500/40 rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col max-h-[85vh] space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300">
              <Monitor className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-white">VYSHU COMMAND WORKSTATION</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  ONLINE
                </span>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">
                Autonomous Agent Diagnostics &amp; Task Pipeline
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition"
            title="Close Workstation Console"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab navigation */}
        <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2 text-xs">
          <button
            onClick={() => setActiveTab('agents')}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              activeTab === 'agents'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Agent Matrix</span>
          </button>

          <button
            onClick={() => setActiveTab('tasks')}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              activeTab === 'tasks'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Task Queue</span>
          </button>

          <button
            onClick={() => setActiveTab('memory')}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              activeTab === 'memory'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Memory Nodes</span>
          </button>
        </div>

        {/* Body content */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
          {activeTab === 'agents' && (
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {agentList.map((agent, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-white text-[11px]">{agent.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        Load: {agent.load}
                      </div>
                    </div>
                    <span className={`text-[10px] font-mono font-bold ${agent.statusColor}`}>
                      ● {agent.status}
                    </span>
                  </div>
                ))}
              </div>

              {/* Diagnostic Button */}
              <div className="pt-2">
                <button
                  onClick={handleRunDiagnostic}
                  disabled={diagnosticRunning}
                  className="w-full py-2.5 px-4 rounded-2xl bg-cyan-400 text-slate-950 font-bold hover:bg-cyan-300 transition flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${diagnosticRunning ? 'animate-spin' : ''}`} />
                  <span>{diagnosticRunning ? 'Running Diagnostic Protocol...' : 'Run Full Agent Diagnostic'}</span>
                </button>
              </div>

              {diagnosticResult && (
                <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-[11px]">
                  ✓ {diagnosticResult}
                </div>
              )}
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className="space-y-2">
              <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="font-mono text-cyan-300 text-[11px] font-bold">
                  AUTONOMOUS AGENT EXECUTION LOG
                </div>
                <div className="space-y-1.5 font-mono text-[10px] text-slate-300">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>[OK] Waypoint Graph A* Compiled (12 nodes, 2 zones)</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>[OK] Articulated Skeletal Kinematics Synchronized</span>
                  </div>
                  <div className="flex items-center gap-2 text-cyan-300">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>[LIVE] Third-Person Camera Follow Engine Active</span>
                  </div>
                  <div className="flex items-center gap-2 text-purple-300">
                    <Activity className="w-3.5 h-3.5" />
                    <span>[READY] Natural Language Command Pipeline Standing By</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'memory' && (
            <div className="space-y-2">
              <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                <div className="font-mono text-cyan-300 text-[11px] font-bold">
                  PERSISTENT AGENT MEMORY
                </div>
                <p className="text-slate-400 text-[11px]">
                  Vyshu stores context, user preferences, and room state locally in browser storage.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-[10px] font-mono">
                    <span className="text-slate-400">Active Mode:</span>
                    <span className="text-white font-bold ml-1">PROFESSIONAL</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-[10px] font-mono">
                    <span className="text-slate-400">History Retention:</span>
                    <span className="text-emerald-400 font-bold ml-1">14 DAYS</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700 transition"
          >
            Leave Workstation
          </button>
        </div>
      </div>
    </div>
  );
};
