import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bell, X, Info, AlertTriangle, CheckCircle, XCircle, Trash2 } from "lucide-react";
import { DesktopNotification } from "../types";

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: DesktopNotification[];
  setNotifications: React.Dispatch<React.SetStateAction<DesktopNotification[]>>;
  theme: string;
}

export default function NotificationCenter({ isOpen, onClose, notifications, setNotifications, theme }: NotificationCenterProps) {
  const [toasts, setToasts] = useState<DesktopNotification[]>([]);

  // Automatically show unread notifications as toasts (max 3 at a time)
  useEffect(() => {
    if (!isOpen) {
      const newUnread = notifications.filter(n => !n.read && !toasts.find(t => t.id === n.id));
      if (newUnread.length > 0) {
        setToasts(prev => [...prev, ...newUnread].slice(-3));
      }
    }
  }, [notifications, isOpen]);

  // Auto-dismiss toasts after 5 seconds
  useEffect(() => {
    if (toasts.length > 0) {
      const timer = setTimeout(() => {
        setToasts(prev => prev.slice(1));
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [toasts]);

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="h-5 w-5 text-emerald-500" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-amber-500" />;
      case 'error': return <XCircle className="h-5 w-5 text-rose-500" />;
      default: return <Info className="h-5 w-5 text-sky-500" />;
    }
  };

  const getBgClass = () => {
    if (theme === 'solarized-light') return 'bg-[#fdf6e3] border-[#d5cbb6] text-[#073642]';
    if (theme === 'neon-cyber') return 'bg-black border-[#f43f5e]/40 text-[#f43f5e] shadow-[0_0_20px_rgba(244,63,94,0.15)]';
    return 'bg-slate-900 border-slate-700/50 text-slate-200';
  };

  const getItemClass = (read: boolean) => {
    if (theme === 'solarized-light') return read ? 'bg-[#eee8d5]/50' : 'bg-[#eee8d5] border-l-4 border-[#268bd2]';
    if (theme === 'neon-cyber') return read ? 'bg-[#f43f5e]/5' : 'bg-[#f43f5e]/15 border-l-4 border-[#f43f5e]';
    return read ? 'bg-slate-800/50' : 'bg-slate-800 border-l-4 border-sky-500';
  };

  return (
    <>
      {/* Toast Popups */}
      <div className="fixed top-14 right-4 z-[90] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {!isOpen && toasts.map((t) => (
            <motion.div
              key={`toast-${t.id}`}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`p-3 rounded-lg shadow-[0_10px_30px_rgba(0,0,0,0.5)] border w-80 pointer-events-auto flex items-start gap-3 backdrop-blur-xl ${getBgClass()}`}
            >
              <div className="shrink-0 mt-0.5">{getIcon(t.type)}</div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm truncate">{t.title}</div>
                <div className="text-xs opacity-80 mt-0.5 line-clamp-2">{t.message}</div>
              </div>
              <button 
                onClick={() => {
                  setToasts(prev => prev.filter(x => x.id !== t.id));
                  setNotifications(prev => prev.map(n => n.id === t.id ? { ...n, read: true } : n));
                }}
                className="shrink-0 opacity-50 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Sidebar Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className={`fixed top-11 bottom-0 right-0 w-80 shadow-2xl border-l z-50 flex flex-col backdrop-blur-2xl ${getBgClass()}`}
          >
            <div className={`p-4 border-b flex items-center justify-between ${theme === 'neon-cyber' ? 'border-[#f43f5e]/40' : 'border-white/10'}`}>
              <div className="flex items-center gap-2 font-bold font-display">
                <Bell className="h-4 w-4" /> Notifications
              </div>
              <div className="flex items-center gap-1">
                {notifications.some(n => !n.read) && (
                  <button onClick={markAllRead} className="text-[10px] uppercase font-bold px-2 py-1 rounded bg-sky-500/20 text-sky-500 hover:bg-sky-500 hover:text-white transition-colors">
                    Mark Read
                  </button>
                )}
                <button onClick={clearAll} className="p-1.5 rounded hover:bg-rose-500/20 text-rose-500 transition-colors" title="Clear All">
                  <Trash2 className="h-4 w-4" />
                </button>
                <button onClick={onClose} className="p-1.5 rounded hover:bg-slate-500/20 transition-colors ml-1">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-2">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center opacity-50 p-6">
                  <Bell className="h-12 w-12 mb-4 opacity-20" />
                  <p className="text-sm font-semibold">No notifications</p>
                  <p className="text-xs mt-1">You're all caught up!</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <div key={n.id} onClick={() => setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x))} className={`p-3 rounded-lg flex items-start gap-3 transition-colors cursor-pointer ${getItemClass(n.read)}`}>
                    <div className="shrink-0 mt-0.5">{getIcon(n.type)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm">{n.title}</div>
                      <div className="text-xs opacity-80 mt-0.5 whitespace-pre-wrap">{n.message}</div>
                      <div className="text-[10px] opacity-50 mt-1 uppercase tracking-wider">
                        {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
