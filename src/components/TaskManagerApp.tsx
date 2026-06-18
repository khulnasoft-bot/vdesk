import React, { useState, useEffect } from "react";
import { Cpu, HardDrive, Trash2, Shield, Activity, RefreshCw } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, YAxis } from "recharts";
import { DesktopWindow, VdeskTheme } from "../types";

interface TaskManagerAppProps {
  windows: DesktopWindow[];
  closeWindow: (id: string) => void;
  theme: VdeskTheme;
}

export default function TaskManagerApp({ windows, closeWindow, theme }: TaskManagerAppProps) {
  const [cpuUsage, setCpuUsage] = useState(12);
  const [ramUsage, setRamUsage] = useState(38);
  const [cpuHistory, setCpuHistory] = useState<number[]>([12, 18, 14, 25, 11, 15, 20, 22, 16, 12]);

  useEffect(() => {
    // Poll to simulate system load fluctuations
    const interval = setInterval(() => {
      const activeWindowFactor = windows.length * 4;
      const nextCpu = Math.max(2, Math.min(99, Math.round(Math.random() * 12 + 5 + activeWindowFactor)));
      const nextRam = Math.max(20, Math.min(95, Math.round(35 + (windows.length * 2) + Math.random() * 1.5)));

      setCpuUsage(nextCpu);
      setRamUsage(nextRam);
      setCpuHistory((prev) => [...prev.slice(1), nextCpu]);
    }, 2500);

    return () => clearInterval(interval);
  }, [windows]);

  const handleKillProcess = (windowId: string, title: string) => {
    const confirmKill = confirm(`Kill active PID for "${title}" window?`);
    if (confirmKill) {
      closeWindow(windowId);
    }
  };

  const isSolarized = theme === "solarized-light";

  return (
    <div
      className="flex flex-col h-full bg-[#1e2330] text-slate-300 font-mono text-xs select-none h-full overflow-hidden"
      style={{
        backgroundColor: isSolarized ? "#fdf6e3" : undefined,
        color: isSolarized ? "#586e75" : undefined,
      }}
    >
      {/* Top dashboard stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 border-b border-slate-800 shrink-0 bg-slate-950/20">
        {/* CPU utilization widget */}
        <div className="p-3 bg-slate-950/30 border border-slate-800 rounded-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold flex items-center gap-1.5 text-slate-200" style={{ color: isSolarized ? "#073642" : undefined }}>
              <Cpu className="h-4 w-4 text-emerald-500 animate-pulse" /> CPU load
            </span>
            <span className="font-bold text-emerald-400">{cpuUsage}%</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded overflow-hidden">
            <div
              className="bg-emerald-500 h-full transition-all duration-500"
              style={{ width: `${cpuUsage}%` }}
            />
          </div>

          {/* Recharts live chart layout */}
          <div className="h-10 pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cpuHistory.map((val, i) => ({ time: i, cpu: val }))}>
                <YAxis domain={[0, 100]} hide />
                <Line 
                  type="monotone" 
                  dataKey="cpu" 
                  stroke="#10b981" 
                  strokeWidth={2} 
                  dot={false} 
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* RAM memory utilization widget */}
        <div className="p-3 bg-slate-950/30 border border-slate-800 rounded-lg space-y-2 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold flex items-center gap-1.5 text-slate-200" style={{ color: isSolarized ? "#073642" : undefined }}>
                <Activity className="h-4 w-4 text-indigo-500" /> Virtual RAM
              </span>
              <span className="font-bold text-indigo-400">
                {ramUsage}% <span className="opacity-40 text-[10px]">({Math.round(4096 * (ramUsage / 100))} MB)</span>
              </span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded overflow-hidden">
              <div
                className="bg-indigo-500 h-full transition-all duration-500"
                style={{ width: `${ramUsage}%` }}
              />
            </div>
          </div>

          <div className="text-[10px] text-gray-500 flex items-center justify-between pt-1">
            <span>Cache Size: L1/L2 Shared</span>
            <span>Allocated: Heap-V8</span>
          </div>
        </div>
      </div>

      {/* Main processes tables */}
      <div className="flex-1 overflow-y-auto p-4 min-h-0 space-y-3">
        <h3 className="font-display font-semibold select-none text-slate-400 flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
          <Shield className="h-4 w-4 text-sky-500" /> Active System PIDs (Process IDs)
        </h3>

        {windows.length === 0 ? (
          <div className="p-6 text-center text-slate-500 border border-dashed border-slate-800 rounded">
            No active custom GUI application processes currently initialized.
          </div>
        ) : (
          <div className="border border-slate-800 rounded overflow-hidden bg-slate-950/20">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/50 border-b border-slate-800 text-[10px] text-slate-400 select-none">
                  <th className="p-2 pl-3">PID</th>
                  <th className="p-2">Name</th>
                  <th className="p-2">App ID</th>
                  <th className="p-2">Status</th>
                  <th className="p-2 text-right pr-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {windows.map((w, index) => {
                  const simulatedPid = 1000 + index * 123 + 47;
                  return (
                    <tr key={w.id} className="hover:bg-slate-800/20 transition-all">
                      <td className="p-2 pl-3 text-slate-400 font-bold">{simulatedPid}</td>
                      <td className="p-2 font-sans font-medium text-slate-200" style={{ color: isSolarized ? "#586e75" : undefined }}>
                        {w.title}
                      </td>
                      <td className="p-2 text-sky-400/90">{w.appId}</td>
                      <td className="p-2">
                        <span className="inline-block px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 font-semibold">
                          RUNNING
                        </span>
                      </td>
                      <td className="p-2 text-right pr-3">
                        <button
                          onClick={() => handleKillProcess(w.id, w.title)}
                          className="p-1 text-rose-500 hover:bg-rose-950/30 rounded"
                          title="SIGKILL Process"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer bar values */}
      <div
        className="h-7 bg-slate-950/40 border-t flex items-center justify-between px-3 text-[10px] text-slate-500 border-slate-800/80"
        style={{
          borderColor: isSolarized ? "#d5cbb6" : undefined,
        }}
      >
        <span>Host VM Node: Active</span>
        <span>Active Processes: {windows.length}</span>
      </div>
    </div>
  );
}
