import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Terminal, Folder, Sliders, Bot, Gamepad2, Globe, FileText, AppWindow } from "lucide-react";
import { DesktopApp, AppId } from "../types";

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  apps: DesktopApp[];
  openApp: (appId: AppId) => void;
  theme: string;
}

export default function GlobalSearch({ isOpen, onClose, apps, openApp, theme }: GlobalSearchProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      setQuery("");
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const filteredApps = apps.filter(app => 
    app.name.toLowerCase().includes(query.toLowerCase()) || 
    app.shortDesc.toLowerCase().includes(query.toLowerCase())
  );

  const handleOpen = (appId: AppId) => {
    openApp(appId);
    onClose();
  };

  const getShortcutIcon = (iconName: string) => {
    switch (iconName) {
      case "terminal": return <Terminal className="h-5 w-5 text-emerald-400" />;
      case "folder": return <Folder className="h-5 w-5 text-amber-500 fill-amber-500/10" />;
      case "mousepad": return <FileText className="h-5 w-5 text-blue-300" />;
      case "globe": return <Globe className="h-5 w-5 text-sky-400" />;
      case "bot": return <Bot className="h-5 w-5 text-purple-400" />;
      case "gamepad": return <Gamepad2 className="h-5 w-5 text-rose-500" />;
      case "settings": return <Sliders className="h-5 w-5 text-blue-400" />;
      case "taskmanager": return <AppWindow className="h-5 w-5 text-slate-300" />;
      default: return <AppWindow className="h-5 w-5 text-sky-400" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, y: -20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: -20, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className={`w-full max-w-xl rounded-xl shadow-2xl overflow-hidden border ${
              theme === "solarized-light" ? "bg-[#fdf6e3] border-[#d5cbb6]" :
              theme === "neon-cyber" ? "bg-black border-[#f43f5e]/40 shadow-[0_0_30px_rgba(244,63,94,0.15)]" :
              "bg-slate-900/95 border-slate-700/50 backdrop-blur-xl"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center px-4 py-3 border-b border-slate-700/50">
              <Search className={`h-5 w-5 mr-3 ${theme === "solarized-light" ? "text-[#586e75]" : theme === "neon-cyber" ? "text-[#f43f5e]" : "text-slate-400"}`} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search apps or type a command... (Press Enter to open first)"
                className={`flex-1 bg-transparent border-none outline-none text-lg ${
                  theme === "solarized-light" ? "text-[#073642] placeholder-[#93a1a1]" :
                  theme === "neon-cyber" ? "text-[#f43f5e] placeholder-[#f43f5e]/50 font-mono" :
                  "text-slate-100 placeholder-slate-500"
                }`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && filteredApps.length > 0) {
                    handleOpen(filteredApps[0].id);
                  }
                }}
              />
              <div className={`text-xs ml-2 px-2 py-1 rounded ${
                theme === "solarized-light" ? "bg-[#eee8d5] text-[#586e75]" :
                theme === "neon-cyber" ? "bg-[#f43f5e]/20 text-[#f43f5e]" :
                "bg-slate-800 text-slate-400"
              }`}>
                ESC to close
              </div>
            </div>
            
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {query && filteredApps.length === 0 ? (
                <div className={`p-4 text-center text-sm ${theme === "solarized-light" ? "text-[#586e75]" : "text-slate-400"}`}>
                  No results found for "{query}"
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  {filteredApps.map((app, index) => (
                    <button
                      key={app.id}
                      onClick={() => handleOpen(app.id)}
                      className={`flex items-center p-3 rounded-lg text-left transition-colors ${
                        index === 0 && query ? (theme === "solarized-light" ? "bg-[#eee8d5]" : theme === "neon-cyber" ? "bg-[#f43f5e]/20" : "bg-slate-800") : 
                        (theme === "solarized-light" ? "hover:bg-[#eee8d5]/50" : theme === "neon-cyber" ? "hover:bg-[#f43f5e]/10" : "hover:bg-slate-800/50")
                      }`}
                    >
                      <div className="p-2 rounded bg-slate-950/30 mr-4 shadow-sm border border-slate-700/20">
                        {getShortcutIcon(app.icon)}
                      </div>
                      <div>
                        <div className={`font-semibold flex items-center gap-2 ${theme === "solarized-light" ? "text-[#073642]" : theme === "neon-cyber" ? "text-[#f43f5e]" : "text-slate-200"}`}>
                          {app.name}
                          {index === 0 && query && (
                            <span className="text-[10px] uppercase tracking-wider bg-sky-500 text-white px-1.5 py-0.5 rounded">Enter ↵</span>
                          )}
                        </div>
                        <div className={`text-xs ${theme === "solarized-light" ? "text-[#586e75]" : theme === "neon-cyber" ? "text-[#f43f5e]/70" : "text-slate-400"}`}>
                          {app.shortDesc}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
