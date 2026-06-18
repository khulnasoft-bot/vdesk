import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Terminal, 
  Folder, 
  FileText, 
  Globe, 
  Bot, 
  Gamepad2, 
  Sliders, 
  AppWindow, 
  Music
} from "lucide-react";
import { DesktopWindow, AppId } from "../types";

interface AltTabSwitcherProps {
  windows: DesktopWindow[];
  bringToFront: (windowId: string) => void;
  setWindows: React.Dispatch<React.SetStateAction<DesktopWindow[]>>;
  theme: string;
}

export default function AltTabSwitcher({ 
  windows, 
  bringToFront, 
  setWindows,
  theme 
}: AltTabSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Filter out any invalid windows and sort by zIndex descending (MRU order)
  const activeWindows = [...windows].sort((a, b) => b.zIndex - a.zIndex);

  const isSolarized = theme === "solarized-light";

  // Map AppId to Lucide Icons
  const getAppIcon = (appId: AppId) => {
    const iconClass = "h-10 w-10 transition-transform group-hover:scale-105 duration-300";
    switch (appId) {
      case "terminal": 
        return <Terminal className={`${iconClass} text-emerald-400`} />;
      case "thunar": 
        return <Folder className={`${iconClass} text-amber-500 fill-amber-500/10`} />;
      case "mousepad": 
        return <FileText className={`${iconClass} text-sky-400`} />;
      case "browser": 
        return <Globe className={`${iconClass} text-cyan-400`} />;
      case "assistant": 
        return <Bot className={`${iconClass} text-purple-400`} />;
      case "minesweeper": 
        return <Gamepad2 className={`${iconClass} text-rose-500`} />;
      case "settings": 
        return <Sliders className={`${iconClass} text-blue-400`} />;
      case "taskmanager": 
        return <AppWindow className={`${iconClass} text-indigo-400`} />;
      case "mediaplayer": 
        return <Music className={`${iconClass} text-rose-400`} />;
      default: 
        return <AppWindow className={`${iconClass} text-slate-400`} />;
    }
  };

  const selectAndClose = (windowId: string) => {
    // 1. Unminimize if minimized
    setWindows((prev) =>
      prev.map((w) => (w.id === windowId ? { ...w, isMinimized: false } : w))
    );
    // 2. Bring to front
    bringToFront(windowId);
    // 3. Clear open state
    setIsOpen(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Support Alt + Tab, Alt + q, Alt + \
      const isSwitcherTrigger = 
        (e.altKey && e.key === "Tab") || 
        (e.altKey && e.key?.toLowerCase() === "q") || 
        (e.altKey && e.key === "\\") ||
        (e.altKey && e.code === "Backslash");

      if (isSwitcherTrigger) {
        if (activeWindows.length === 0) return;
        e.preventDefault();

        if (!isOpen) {
          setIsOpen(true);
          // Highlight the second item (index 1) which is the previously active window.
          // If only 1 window exists, highlight index 0.
          const nextIdx = activeWindows.length > 1 ? 1 : 0;
          setSelectedIndex(nextIdx);
        } else {
          // Cycle through open windows
          const step = e.shiftKey ? -1 : 1;
          setSelectedIndex((prev) => (prev + step + activeWindows.length) % activeWindows.length);
        }
      }

      // Handle arrow key navigation when open
      if (isOpen) {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          setSelectedIndex((prev) => (prev + 1) % activeWindows.length);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          setSelectedIndex((prev) => (prev - 1 + activeWindows.length) % activeWindows.length);
        } else if (e.key === "Escape") {
          e.preventDefault();
          setIsOpen(false);
        } else if (e.key === "Enter") {
          e.preventDefault();
          if (activeWindows[selectedIndex]) {
            selectAndClose(activeWindows[selectedIndex].id);
          }
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      // If Alt key is released, confirm selection
      if (isOpen && e.key === "Alt") {
        if (activeWindows[selectedIndex]) {
          selectAndClose(activeWindows[selectedIndex].id);
        } else {
          setIsOpen(false);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [isOpen, selectedIndex, activeWindows.length]);

  if (!isOpen || activeWindows.length === 0) return null;

  return (
    <AnimatePresence>
      <div 
        id="alt-tab-switcher-backdrop"
        className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/40 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          id="alt-tab-switcher-content"
          className={`flex flex-col max-w-[90vw] p-6 rounded-2xl border shadow-2xl transition-all duration-300 ${
            isSolarized 
              ? "bg-[#fdf6e3]/95 border-[#93a1a1]/40 text-[#586e75]" 
              : "bg-slate-900/95 border-slate-700/60 text-slate-150"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header Title */}
          <div className="flex items-center justify-between mb-5 select-none">
            <h3 className="font-sans font-bold text-xs uppercase tracking-wider opacity-85">
              Task Switcher
            </h3>
            <span className="font-mono text-[10px] opacity-60">
              {activeWindows.length} Active {activeWindows.length === 1 ? "Window" : "Windows"}
            </span>
          </div>

          {/* Windows Grid */}
          <div className="flex flex-wrap md:flex-nowrap items-center justify-center gap-3 py-1">
            {activeWindows.map((win, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={win.id}
                  id={`alt-tab-item-${win.id}`}
                  type="button"
                  onClick={() => selectAndClose(win.id)}
                  className={`group relative flex flex-col items-center justify-center w-28 h-28 p-3 rounded-xl transition-all duration-200 cursor-pointer border select-none ${
                    isSelected 
                      ? isSolarized
                        ? "bg-[#eee8d5] border-[#268bd2] ring-2 ring-[#268bd2]/10 scale-105"
                        : "bg-sky-500/15 border-sky-400 ring-2 ring-sky-500/25 scale-105"
                      : isSolarized
                        ? "bg-[#fdf6e3] hover:bg-[#eee8d5]/50 border-transparent text-[#657b83]"
                        : "bg-slate-800/40 hover:bg-slate-800/80 border-transparent text-slate-300"
                  }`}
                >
                  {/* Minimized Indicator Badge */}
                  {win.isMinimized && (
                    <span className={`absolute top-2 right-2 text-[8px] font-mono px-1 rounded uppercase tracking-wider ${
                      isSolarized ? "bg-slate-200 text-slate-500" : "bg-slate-700/60 text-slate-400"
                    }`}>
                      Min
                    </span>
                  )}

                  {/* Big App Icon */}
                  <div className="mb-3">
                    {getAppIcon(win.appId)}
                  </div>

                  {/* Window/App Name */}
                  <span className={`font-sans font-semibold text-center text-xs truncate w-full ${
                    isSelected 
                      ? isSolarized ? "text-[#268bd2]" : "text-sky-350"
                      : ""
                  }`}>
                    {win.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Switcher Controls Legend Helper info */}
          <div className={`mt-5 pt-3 border-t text-[10px] text-center font-mono opacity-70 ${
            isSolarized ? "border-[#93a1a1]/20" : "border-slate-800"
          }`}>
            Press <kbd className="px-1.5 py-0.5 rounded bg-black/10 border border-black/20">Alt</kbd> + <kbd className="px-1.5 py-0.5 rounded bg-black/10 border border-black/20">Tab</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-black/10 border border-black/20">q</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-black/10 border border-black/20">\</kbd> to cycle.
            <br className="sm:hidden" /> Release <kbd className="px-1.5 py-0.5 rounded bg-black/10 border border-black/20">Alt</kbd> to select.
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
