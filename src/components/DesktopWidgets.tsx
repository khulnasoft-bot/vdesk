import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Clock, StickyNote, CloudRain, Cpu, X } from "lucide-react";
import { DesktopWidget, WidgetType } from "../types";

interface DesktopWidgetsProps {
  widgets: DesktopWidget[];
  setWidgets: React.Dispatch<React.SetStateAction<DesktopWidget[]>>;
  theme: string;
}

export default function DesktopWidgets({ widgets, setWidgets, theme }: DesktopWidgetsProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const updateWidget = (id: string, updates: Partial<DesktopWidget>) => {
    setWidgets((prev) => prev.map((w) => (w.id === id ? { ...w, ...updates } : w)));
  };

  const removeWidget = (id: string) => {
    setWidgets((prev) => prev.filter((w) => w.id !== id));
  };

  const renderClockWidget = (widget: DesktopWidget) => (
    <div className={`p-4 rounded-3xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.6)] flex flex-col items-center justify-center relative w-48 h-48 backdrop-blur-xl border ${
      theme === 'solarized-light' ? 'bg-[#fdf6e3]/70 border-[#d5cbb6]' :
      theme === 'neon-cyber' ? 'bg-black/80 border-[#f43f5e]/40 shadow-[0_0_20px_rgba(244,63,94,0.2)]' :
      'bg-slate-900/40 border-slate-700/50'
    }`}>
      <Clock className={`absolute top-4 left-4 h-4 w-4 ${theme === 'solarized-light' ? 'text-[#586e75]' : 'text-slate-400'}`} />
      <button onClick={() => removeWidget(widget.id)} className="absolute top-4 right-4 text-slate-400 hover:text-rose-500 opacity-0 transition-opacity group-hover:opacity-100"><X className="h-4 w-4"/></button>
      <div className={`text-4xl font-bold font-mono tracking-tighter ${
        theme === 'solarized-light' ? 'text-[#073642]' :
        theme === 'neon-cyber' ? 'text-[#f43f5e] drop-shadow-[0_0_8px_rgba(244,63,94,0.8)]' :
        'text-slate-100'
      }`}>
        {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </div>
      <div className={`text-xs mt-2 font-semibold uppercase tracking-widest ${
        theme === 'solarized-light' ? 'text-[#268bd2]' :
        theme === 'neon-cyber' ? 'text-[#f43f5e]/70' :
        'text-sky-400'
      }`}>
        {time.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
      </div>
    </div>
  );

  const renderNotesWidget = (widget: DesktopWidget) => (
    <div className={`p-4 rounded-2xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.4)] flex flex-col relative w-64 h-64 backdrop-blur-xl border ${
      theme === 'solarized-light' ? 'bg-[#fdf6e3]/90 border-[#d5cbb6]' :
      theme === 'neon-cyber' ? 'bg-[#f43f5e]/10 border-[#f43f5e]/40 shadow-[0_0_20px_rgba(244,63,94,0.15)]' :
      'bg-amber-200/90 border-amber-300'
    }`}>
      <div className={`flex justify-between items-center mb-3 border-b pb-2 ${
        theme === 'neon-cyber' ? 'border-[#f43f5e]/40' : 'border-black/10'
      }`}>
        <div className="flex items-center gap-2">
          <StickyNote className={`h-4 w-4 ${theme === 'neon-cyber' ? 'text-[#f43f5e]' : 'text-amber-700'}`} />
          <span className={`text-xs font-bold uppercase tracking-wider ${theme === 'neon-cyber' ? 'text-[#f43f5e]' : 'text-amber-800'}`}>Quick Notes</span>
        </div>
        <button onClick={() => removeWidget(widget.id)} className={`opacity-0 transition-opacity group-hover:opacity-100 ${theme === 'neon-cyber' ? 'text-[#f43f5e]/70 hover:text-[#f43f5e]' : 'text-amber-700 hover:text-rose-600'}`}><X className="h-4 w-4"/></button>
      </div>
      <textarea 
        value={widget.content || ""}
        onChange={(e) => updateWidget(widget.id, { content: e.target.value })}
        placeholder="Type here..."
        className={`flex-1 w-full bg-transparent border-none outline-none resize-none font-sans text-sm ${
          theme === 'solarized-light' ? 'text-[#073642] placeholder-[#93a1a1]' :
          theme === 'neon-cyber' ? 'text-[#f43f5e] placeholder-[#f43f5e]/50 font-mono' :
          'text-amber-900 placeholder-amber-700/50'
        }`}
      />
    </div>
  );

  const renderSystemWidget = (widget: DesktopWidget) => (
    <div className={`p-5 rounded-3xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.6)] flex flex-col relative w-60 h-auto backdrop-blur-xl border ${
      theme === 'solarized-light' ? 'bg-[#fdf6e3]/70 border-[#d5cbb6]' :
      theme === 'neon-cyber' ? 'bg-black/80 border-[#f43f5e]/40 shadow-[0_0_20px_rgba(244,63,94,0.2)]' :
      'bg-slate-900/40 border-slate-700/50'
    }`}>
      <Cpu className={`absolute top-4 left-4 h-4 w-4 ${theme === 'solarized-light' ? 'text-[#586e75]' : 'text-slate-400'}`} />
      <button onClick={() => removeWidget(widget.id)} className="absolute top-4 right-4 text-slate-400 hover:text-rose-500 opacity-0 transition-opacity group-hover:opacity-100"><X className="h-4 w-4"/></button>
      <div className={`text-center font-bold text-xs uppercase tracking-widest mt-1 mb-5 ${
        theme === 'solarized-light' ? 'text-[#073642]' :
        theme === 'neon-cyber' ? 'text-[#f43f5e]' :
        'text-slate-200'
      }`}>
        System Status
      </div>
      
      <div className="space-y-4">
        <div>
          <div className={`flex justify-between text-xs font-semibold mb-1.5 ${theme === 'solarized-light' ? 'text-[#586e75]' : 'text-slate-400'}`}>
            <span>CPU</span><span>32%</span>
          </div>
          <div className={`h-2 rounded-full overflow-hidden ${theme === 'solarized-light' ? 'bg-[#eee8d5]' : 'bg-slate-800'}`}>
            <div className="h-full bg-emerald-400 w-[32%]" />
          </div>
        </div>
        <div>
          <div className={`flex justify-between text-xs font-semibold mb-1.5 ${theme === 'solarized-light' ? 'text-[#586e75]' : 'text-slate-400'}`}>
            <span>RAM</span><span>4.2 GB</span>
          </div>
          <div className={`h-2 rounded-full overflow-hidden ${theme === 'solarized-light' ? 'bg-[#eee8d5]' : 'bg-slate-800'}`}>
            <div className="h-full bg-sky-400 w-[65%]" />
          </div>
        </div>
        <div>
          <div className={`flex justify-between text-xs font-semibold mb-1.5 ${theme === 'solarized-light' ? 'text-[#586e75]' : 'text-slate-400'}`}>
            <span>Disk</span><span>12%</span>
          </div>
          <div className={`h-2 rounded-full overflow-hidden ${theme === 'solarized-light' ? 'bg-[#eee8d5]' : 'bg-slate-800'}`}>
            <div className="h-full bg-purple-400 w-[12%]" />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {widgets.map((widget) => (
        <motion.div
          key={widget.id}
          drag
          dragMomentum={false}
          initial={{ x: widget.x, y: widget.y }}
          onDragEnd={(_, info) => {
            updateWidget(widget.id, {
              x: widget.x + info.offset.x,
              y: widget.y + info.offset.y,
            });
          }}
          className="absolute z-10 cursor-move group"
          style={{ x: widget.x, y: widget.y }}
        >
          {widget.type === "clock" && renderClockWidget(widget)}
          {widget.type === "notes" && renderNotesWidget(widget)}
          {widget.type === "system" && renderSystemWidget(widget)}
        </motion.div>
      ))}
    </>
  );
}
