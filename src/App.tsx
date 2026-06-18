import React, { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Terminal,
  Folder,
  Sliders,
  SlidersHorizontal,
  Bot,
  Gamepad2,
  Calendar,
  Layers,
  ChevronRight,
  Sparkles,
  Search,
  Monitor,
  Activity,
  Maximize2,
  Minimize2,
  X,
  Volume2,
  RefreshCw,
  Clock,
  BatteryCharging,
  Cpu,
  LogOut,
  AppWindow,
  Sun,
  Bell,
  LayoutGrid,
  StickyNote
} from "lucide-react";

import { AppId, DesktopApp, DesktopWindow, DesktopSettings, FileSystem, VdeskTheme, DesktopWidget, DesktopNotification } from "./types";
import { INITIAL_FILESYSTEM, DESKTOP_WALLPAPERS } from "./fsData";

// Individual Desktop App Components
import TerminalApp from "./components/TerminalApp";
import ThunarApp from "./components/ThunarApp";
import MousepadApp from "./components/MousepadApp";
import BrowserApp from "./components/BrowserApp";
import MinesweeperApp from "./components/MinesweeperApp";
import SettingsApp from "./components/SettingsApp";
import TaskManagerApp from "./components/TaskManagerApp";
import AssistantApp from "./components/AssistantApp";
import WhiskerMenu from "./components/WhiskerMenu";
import GlobalSearch from "./components/GlobalSearch";
import DesktopWidgets from "./components/DesktopWidgets";
import NotificationCenter from "./components/NotificationCenter";
import MediaPlayerApp from "./components/MediaPlayerApp";
import AltTabSwitcher from "./components/AltTabSwitcher";

const ALL_APPS: DesktopApp[] = [
  { id: "terminal", name: "Xfce Terminal", category: "System", shortDesc: "Powerful bash-sim command terminal with AI", icon: "terminal" },
  { id: "thunar", name: "Thunar File Manager", category: "Accessories", shortDesc: "Graphical directory explorer & file utility", icon: "folder" },
  { id: "mousepad", name: "Mousepad Text Editor", category: "Development", shortDesc: "Minimalist tabbed plain-text source writer", icon: "mousepad" },
  { id: "browser", name: "WebSurfer Web Browser", category: "Multimedia", shortDesc: "Preloaded developer dashboard page browser", icon: "globe" },
  { id: "assistant", name: "Xfce-AI Companion", category: "Development", shortDesc: "Your server-side Gemini system assistant", icon: "bot" },
  { id: "minesweeper", name: "Xfce Games: Minesweeper", category: "Games", shortDesc: "Standard offline logic tile-sweeping game", icon: "gamepad" },
  { id: "settings", name: "Settings Manager", category: "Settings", shortDesc: "Fine-tune workspace panel scales, wallpapers, themes", icon: "settings" },
  { id: "taskmanager", name: "TaskManager Diagnostic", category: "System", shortDesc: "Monitor CPU, virtual RAM overhead & running threads", icon: "taskmanager" },
  { id: "mediaplayer", name: "Media Player", category: "Multimedia", shortDesc: "Play audio tracks with visualizer & playlist", icon: "music" },
];

export default function App() {
  const [fileSystem, setFileSystem] = useState<FileSystem>(() => {
    try {
      const stored = localStorage.getItem("vdesk_fs");
      return stored ? JSON.parse(stored) : INITIAL_FILESYSTEM;
    } catch (e) {
      console.error("Failed to load file system from localStorage:", e);
      return INITIAL_FILESYSTEM;
    }
  });
  const [currentPath, setCurrentPath] = useState("/home/user");
  const [windows, setWindows] = useState<DesktopWindow[]>([]);
  const [settings, setSettings] = useState<DesktopSettings>(() => {
    const defaultSettings: DesktopSettings = {
      wallpaper: "linear-gradient(to top, #020617, #0f172a, #064e3b, #047857)",
      theme: "xfce-dark",
      panelPosition: "bottom",
      panelOpacity: 0.9,
      activeWorkspace: 0,
      workspacesCount: 4,
      volume: 50,
      brightness: 80,
    };
    try {
      const stored = localStorage.getItem("vdesk_settings");
      return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings;
    } catch (e) {
      console.error("Failed to load settings from localStorage:", e);
      return defaultSettings;
    }
  });

  const [isWhiskerOpen, setIsWhiskerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number } | null>(null);
  const [activeZIndex, setActiveZIndex] = useState(10);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [snapPreview, setSnapPreview] = useState<'left' | 'right' | 'top' | null>(null);

  const [widgets, setWidgets] = useState<DesktopWidget[]>(() => {
    try {
      const stored = localStorage.getItem("vdesk_widgets");
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
    // Default widgets for new users
    return [
      { id: "clock-init", type: "clock", x: window.innerWidth > 800 ? window.innerWidth - 240 : 40, y: 60 },
      { id: "system-init", type: "system", x: window.innerWidth > 800 ? window.innerWidth - 280 : 40, y: 280 },
    ];
  });

  const [notifications, setNotifications] = useState<DesktopNotification[]>([]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const addNotification = (title: string, message: string, type: DesktopNotification['type'] = 'info') => {
    setNotifications(prev => [{
      id: `notif-${Date.now()}`,
      title,
      message,
      type,
      timestamp: new Date().toISOString(),
      read: false
    }, ...prev]);
  };

  // Initial welcome notification
  useEffect(() => {
    addNotification("System Ready", "Welcome to VDesk! Your virtual desktop environment is loaded and ready.", "success");
  }, []);

  // Global Search Shortcut
  useEffect(() => {
    const handleGlobalSearchShortcut = (e: KeyboardEvent) => {
      if (((e.metaKey || e.ctrlKey) && e.key === "k") || (e.ctrlKey && e.code === "Space")) {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener("keydown", handleGlobalSearchShortcut);
    return () => window.removeEventListener("keydown", handleGlobalSearchShortcut);
  }, []);

  // Clock Update Interval
  useEffect(() => {
    const t = setInterval(() => setCurrentDate(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Sync fileSystem changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("vdesk_fs", JSON.stringify(fileSystem));
    } catch (e) {
      console.error("Failed to save file system to localStorage:", e);
    }
  }, [fileSystem]);

  // Sync settings changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("vdesk_settings", JSON.stringify(settings));
    } catch (e) {
      console.error("Failed to save settings to localStorage:", e);
    }
  }, [settings]);

  // Sync widgets changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("vdesk_widgets", JSON.stringify(widgets));
    } catch (e) {
      console.error("Failed to save widgets to localStorage:", e);
    }
  }, [widgets]);

  const resetSystem = () => {
    try {
      localStorage.removeItem("vdesk_fs");
      localStorage.removeItem("vdesk_settings");
      localStorage.removeItem("vdesk_widgets");
    } catch (e) {
      console.error("Failed to clear localStorage on system reset:", e);
    }
    setFileSystem(INITIAL_FILESYSTEM);
    const defaultSettings: DesktopSettings = {
      wallpaper: "linear-gradient(to top, #020617, #0f172a, #064e3b, #047857)",
      theme: "xfce-dark",
      panelPosition: "bottom",
      panelOpacity: 0.9,
      activeWorkspace: 0,
      workspacesCount: 4,
      volume: 50,
      brightness: 80,
    };
    setSettings(defaultSettings);
    setCurrentPath("/home/user");
    setWindows([]);
    setWidgets([
      { id: "clock-init", type: "clock", x: window.innerWidth > 800 ? window.innerWidth - 240 : 40, y: 60 },
      { id: "system-init", type: "system", x: window.innerWidth > 800 ? window.innerWidth - 280 : 40, y: 280 },
    ]);
    setIsWhiskerOpen(false);
    setShowCalendar(false);
  };

  // Bring Clicked Window to front
  const bringToFront = (windowId: string) => {
    setActiveZIndex((prev) => {
      const next = prev + 1;
      setWindows((winList) =>
        winList.map((w) => (w.id === windowId ? { ...w, zIndex: next } : w))
      );
      return next;
    });
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest(".desktop-window, .taskbar-panel")) return; // Don't override window or panel context menus
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  const hideContextMenu = () => {
    if (contextMenu) setContextMenu(null);
  };

  const openApp = (appId: AppId, params?: any) => {
    // See if app exists in window stack
    const appInfo = ALL_APPS.find((a) => a.id === appId);
    if (!appInfo) {
      return;
    }

    // Single-instance app matching
    const existing = windows.find((w) => w.appId === appId);
    if (existing) {
      // Restore if minimized
      setWindows((prev) =>
        prev.map((w) => (w.id === existing.id ? { ...w, isMinimized: false } : w))
      );
      bringToFront(existing.id);
      return;
    }

    // Calculate spawning offset coordinates
    const offsetCount = windows.length * 20;
    const windowWidth = appId === "thunar" || appId === "browser" ? 640 : appId === "settings" || appId === "assistant" ? 560 : 420;
    const windowHeight = appId === "minesweeper" ? 380 : 440;

    const newWindow: DesktopWindow = {
      id: `${appId}-${Date.now()}`,
      appId,
      title: appInfo.name,
      isMinimized: false,
      isMaximized: false,
      x: Math.max(40, 120 + offsetCount),
      y: Math.max(40, 80 + offsetCount),
      width: windowWidth,
      height: windowHeight,
      zIndex: activeZIndex + 1,
      params,
    };

    setActiveZIndex((z) => z + 1);
    setWindows((prev) => [...prev, newWindow]);
  };

  const closeWindow = (windowId: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== windowId));
  };

  const toggleMinimize = (windowId: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === windowId ? { ...w, isMinimized: !w.isMinimized } : w))
    );
  };

  const toggleMaximize = (windowId: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === windowId ? { ...w, isMaximized: !w.isMaximized } : w))
    );
  };

  // Draggable Titlebar behavior
  const handleDragStart = (e: React.MouseEvent, windowId: string) => {
    e.preventDefault();
    bringToFront(windowId);
    const win = windows.find((w) => w.id === windowId);
    if (!win || win.isMaximized) {
      return;
    }

    const startX = e.clientX;
    const startY = e.clientY;
    const initialX = win.x;
    const initialY = win.y;

    let currentSnap: 'left' | 'right' | 'top' | null = null;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      // Determine snap preview
      const mouseX = moveEvent.clientX;
      const mouseY = moveEvent.clientY;
      const screenWidth = window.innerWidth;
      
      let newSnap: 'left' | 'right' | 'top' | null = null;
      if (mouseX <= 20) newSnap = 'left';
      else if (mouseX >= screenWidth - 20) newSnap = 'right';
      else if (mouseY <= 20) newSnap = 'top';

      if (newSnap !== currentSnap) {
        currentSnap = newSnap;
        setSnapPreview(newSnap);
      }

      setWindows((prev) =>
        prev.map((w) =>
          w.id === windowId
            ? {
                ...w,
                x: initialX + deltaX,
                y: initialY + deltaY,
              }
            : w
        )
      );
    };

    const handleMouseUp = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      
      setSnapPreview(null);

      if (currentSnap) {
        const screenWidth = window.innerWidth;
        const panelHeight = 44; // Approx panel height (11 * 4 = 44px)
        const availableHeight = window.innerHeight - panelHeight;
        const panelOffset = settings.panelPosition === "top" ? panelHeight : 0;

        setWindows((prev) =>
          prev.map((w) => {
            if (w.id === windowId) {
              if (currentSnap === "left") {
                return { ...w, x: 0, y: panelOffset, width: screenWidth / 2, height: availableHeight, isMaximized: false };
              } else if (currentSnap === "right") {
                return { ...w, x: screenWidth / 2, y: panelOffset, width: screenWidth / 2, height: availableHeight, isMaximized: false };
              } else if (currentSnap === "top") {
                return { ...w, isMaximized: true };
              }
            }
            return w;
          })
        );
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  // Corner Resize Handler
  const handleResizeStart = (e: React.MouseEvent, windowId: string) => {
    e.preventDefault();
    e.stopPropagation();
    bringToFront(windowId);
    const win = windows.find((w) => w.id === windowId);
    if (!win || win.isMaximized) {
      return;
    }

    const startX = e.clientX;
    const startY = e.clientY;
    const initialWidth = win.width;
    const initialHeight = win.height;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      setWindows((prev) =>
        prev.map((w) =>
          w.id === windowId
            ? {
                ...w,
                width: Math.max(340, initialWidth + deltaX),
                height: Math.max(220, initialHeight + deltaY),
              }
            : w
        )
      );
    };

    const handleMouseUp = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  // Custom visual class pairings based on the active DE template theme state
  const getThemeClasses = () => {
    switch (settings.theme) {
      case "solarized-light":
        return {
          desktopBg: "#eee8d5",
          panelBg: "bg-[#eee8d5] text-[#586e75] border-[#d5cbb6]",
          whiskerButton: "text-[#586e75] bg-[#fdf6e3]/50 border-[#d5cbb6] hover:bg-[#268bd2] hover:text-white",
          windowBorder: "border-[#d5cbb6] shadow-md rounded-lg overflow-hidden bg-[#eee8d5]",
          windowHeader: "bg-[#eee8d5] text-[#073642] border-[#d5cbb6] font-display",
          workspaceButton: "border-[#d5cbb6] hover:bg-[#cbd5e1]",
          workspaceActive: "bg-[#268bd2] text-white font-bold",
        };
      case "nord":
        return {
          desktopBg: "#2e3440",
          panelBg: "bg-[#2e3440] text-[#eceff4] border-[#3b4252]",
          whiskerButton: "text-[#d8dee9] hover:bg-[#88c0d0]/10 border-[#3b4252]",
          windowBorder: "border-[#4c566a] shadow-2xl rounded-lg overflow-hidden bg-[#2e3440]",
          windowHeader: "bg-[#2e3440] text-[#eceff4] border-[#434c5e] font-display",
          workspaceButton: "border-[#3b4252] hover:bg-[#3b4252]/40 text-[#d8dee9]",
          workspaceActive: "bg-[#88c0d0] text-[#2e3440] font-bold",
        };
      case "classic-teal":
        return {
          desktopBg: "#008080", // Standard Windows 95 Teal
          panelBg: "bg-[#c0c0c0] text-black border-t-2 border-white/50 border-b-2 border-black/50 shadow-inner",
          whiskerButton: "text-black bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black font-bold font-sans",
          windowBorder: "border-2 border-t-white border-l-white border-r-black border-b-black bg-[#c0c0c0] overflow-hidden",
          windowHeader: "bg-gradient-to-r from-blue-900 to-sky-650 text-white font-bold p-1 px-2 text-xs",
          workspaceButton: "border border-gray-400 hover:bg-gray-300 text-black",
          workspaceActive: "bg-blue-900 text-white font-bold shadow-inner border-2 border-black/40",
        };
      case "neon-cyber":
        return {
          desktopBg: "#030005",
          panelBg: "bg-black text-[#f43f5e] border-[#f43f5e]/40 shadow-[0_0_15px_rgba(244,63,94,0.1)]",
          whiskerButton: "text-[#f43f5e] hover:bg-[#f43f5e]/10 border-[#f43f5e]/40",
          windowBorder: "border-2 border-[#f43f5e] shadow-[0_0_20px_rgba(244,63,94,0.25)] rounded-md bg-black",
          windowHeader: "bg-black text-[#f43f5e] border-b border-[#f43f5e]/40 font-mono tracking-wider font-bold",
          workspaceButton: "border-[#f43f5e]/20 text-[#f43f5e] hover:bg-[#f43f5e]/10",
          workspaceActive: "bg-[#f43f5e] text-black font-bold shadow-[0_0_10px_rgba(244,63,94,0.4)]",
        };
      default: // xfce-dark
        return {
          desktopBg: "#1a1c2c",
          panelBg: "bg-[#2d2d2d]/95 border-slate-750 text-slate-200 border-t border-b shadow-2xl backdrop-blur-md",
          whiskerButton: "text-white bg-indigo-600 hover:bg-indigo-500 border-indigo-500 shadow-inner rounded-md font-sans tracking-wide",
          windowBorder: "border border-slate-700/60 shadow-[0_12px_40px_rgba(0,0,0,0.6)] rounded-lg overflow-hidden bg-[#141622]",
          windowHeader: "bg-slate-900 border-b border-slate-800 text-slate-100 font-display",
          workspaceButton: "border-slate-800 hover:bg-slate-800/40 text-slate-300",
          workspaceActive: "bg-indigo-600 text-white font-bold shadow-inner border border-indigo-500",
        };
    }
  };

  const activeTheme = getThemeClasses();

  // App Launcher renderer matching individual tabs/menus
  const renderAppContent = (w: DesktopWindow) => {
    switch (w.appId) {
      case "terminal":
        return (
          <TerminalApp
            currentPath={currentPath}
            setCurrentPath={setCurrentPath}
            fileSystem={fileSystem}
            setFileSystem={setFileSystem}
            openApp={openApp}
            theme={settings.theme}
          />
        );
      case "thunar":
        return (
          <ThunarApp
            currentPath={currentPath}
            setCurrentPath={setCurrentPath}
            fileSystem={fileSystem}
            setFileSystem={setFileSystem}
            openApp={openApp}
            theme={settings.theme}
          />
        );
      case "mousepad":
        return (
          <MousepadApp
            params={w.params}
            fileSystem={fileSystem}
            setFileSystem={setFileSystem}
            theme={settings.theme}
          />
        );
      case "browser":
        return <BrowserApp theme={settings.theme} />;
      case "minesweeper":
        return <MinesweeperApp theme={settings.theme} />;
      case "settings":
        return (
          <SettingsApp
            settings={settings}
            setSettings={setSettings}
            fileSystem={fileSystem}
            resetSystem={resetSystem}
          />
        );
      case "taskmanager":
        return <TaskManagerApp windows={windows} closeWindow={closeWindow} theme={settings.theme} />;
      case "assistant":
        return (
          <AssistantApp
            theme={settings.theme}
            fileSystem={fileSystem}
            setFileSystem={setFileSystem}
            openApp={openApp}
            addNotification={addNotification}
            setSettings={setSettings}
          />
        );
      case "mediaplayer":
        return <MediaPlayerApp theme={settings.theme} />;
      default:
        return <div className="p-4">App not implemented.</div>;
    }
  };

  const getShortcutIcon = (appId: AppId) => {
    switch (appId) {
      case "terminal":
        return <Terminal className="h-6 w-6 text-emerald-400 group-hover:scale-110 transition-transform" />;
      case "thunar":
        return <Folder className="h-6 w-6 text-amber-500 fill-amber-500/10 group-hover:scale-110 transition-transform" />;
      case "assistant":
        return <Bot className="h-6 w-6 text-purple-400 group-hover:scale-110 transition-transform" />;
      case "minesweeper":
        return <Gamepad2 className="h-6 w-6 text-rose-500 group-hover:scale-110 transition-transform" />;
      case "settings":
        return <Sliders className="h-6 w-6 text-blue-400 group-hover:scale-110 transition-transform" />;
      default:
        return <AppWindow className="h-6 w-6 text-sky-400" />;
    }
  };

  return (
    <div
      className="relative w-screen h-screen overflow-hidden flex flex-col select-none font-sans"
      style={{
        background: settings.theme === "classic-teal" ? "#008080" : settings.theme === "xfce-dark" ? "#1a1c2c" : settings.wallpaper,
        filter: `brightness(${settings.brightness}%)`,
      }}
      onContextMenu={handleContextMenu}
      onClick={hideContextMenu}
    >
      {/* Context Menu Overlay */}
      <AnimatePresence>
        {contextMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.1 }}
            className={`fixed z-50 w-56 rounded border shadow-2xl py-1 ${activeTheme.windowBorder}`}
            style={{ left: contextMenu.x, top: contextMenu.y }}
            onContextMenu={(e) => e.preventDefault()}
          >
            <div className="px-3 py-1.5 text-xs text-gray-400 font-bold uppercase tracking-wider mb-1 border-b border-white/10">Workspace</div>
            <button
              onClick={() => { openApp("terminal"); hideContextMenu(); }}
              className="w-full text-left px-4 py-2 text-sm hover:bg-sky-500 hover:text-white flex items-center gap-2"
              style={{ color: settings.theme === "solarized-light" ? "#073642" : "inherit" }}
            >
              <Terminal className="h-4 w-4" /> Open Terminal Here
            </button>
            <button
              onClick={() => { openApp("settings"); hideContextMenu(); }}
              className="w-full text-left px-4 py-2 text-sm hover:bg-sky-500 hover:text-white flex items-center gap-2"
              style={{ color: settings.theme === "solarized-light" ? "#073642" : "inherit" }}
            >
              <LayoutGrid className="h-4 w-4" /> Change Background
            </button>
            <button
              onClick={() => { openApp("thunar"); hideContextMenu(); }}
              className="w-full text-left px-4 py-2 text-sm hover:bg-sky-500 hover:text-white flex items-center gap-2"
              style={{ color: settings.theme === "solarized-light" ? "#073642" : "inherit" }}
            >
              <Folder className="h-4 w-4" /> Open File Manager
            </button>
            <div className="h-px w-full bg-white/10 my-1"></div>
            <div className="px-3 py-1 text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Add Widget</div>
            <button
              onClick={() => { setWidgets(w => [...w, { id: `clock-${Date.now()}`, type: "clock", x: contextMenu.x, y: contextMenu.y }]); hideContextMenu(); }}
              className="w-full text-left px-4 py-1.5 text-sm hover:bg-sky-500 hover:text-white flex items-center gap-2"
              style={{ color: settings.theme === "solarized-light" ? "#073642" : "inherit" }}
            >
              <Clock className="h-4 w-4" /> Clock Widget
            </button>
            <button
              onClick={() => { setWidgets(w => [...w, { id: `notes-${Date.now()}`, type: "notes", x: contextMenu.x, y: contextMenu.y }]); hideContextMenu(); }}
              className="w-full text-left px-4 py-1.5 text-sm hover:bg-sky-500 hover:text-white flex items-center gap-2"
              style={{ color: settings.theme === "solarized-light" ? "#073642" : "inherit" }}
            >
              <StickyNote className="h-4 w-4" /> Sticky Note
            </button>
            <button
              onClick={() => { setWidgets(w => [...w, { id: `system-${Date.now()}`, type: "system", x: contextMenu.x, y: contextMenu.y }]); hideContextMenu(); }}
              className="w-full text-left px-4 py-1.5 text-sm hover:bg-sky-500 hover:text-white flex items-center gap-2"
              style={{ color: settings.theme === "solarized-light" ? "#073642" : "inherit" }}
            >
              <Cpu className="h-4 w-4" /> System Monitor
            </button>
            <div className="h-px w-full bg-white/10 my-1"></div>
            <button
              onClick={() => hideContextMenu()}
              className="w-full text-left px-4 py-2 text-sm hover:bg-rose-500 hover:text-white flex items-center gap-2"
              style={{ color: settings.theme === "solarized-light" ? "#073642" : "inherit" }}
            >
              <X className="h-4 w-4" /> Close
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Visual Ambient Glows - Professional Polish Theme */}
      <div className="absolute inset-0 opacity-20 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[55%] h-[55%] rounded-full bg-blue-500 blur-[130px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[55%] h-[55%] rounded-full bg-indigo-600 blur-[130px]" />
      </div>

      {/* Cyber scanline overlay */}
      {settings.theme === "neon-cyber" && <div className="retro-scanlines absolute inset-0 pointer-events-none z-10" />}

      {/* Panel Top layout */}
      {settings.panelPosition === "top" && (
        <header
          className={`h-11 px-3 border-b flex items-center justify-between pointer-events-auto select-none grow-0 shrink-0 select-none z-40 ${activeTheme.panelBg}`}
          style={{ opacity: settings.panelOpacity }}
        >
          {/* Panel left */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {/* Whisker menu toggle button */}
            <button
              onClick={() => setIsWhiskerOpen(!isWhiskerOpen)}
              className={`p-1.5 px-3 rounded hover:bg-slate-700/25 flex items-center gap-1.5 font-display font-bold text-xs cursor-pointer border transition-all shrink-0 ${activeTheme.whiskerButton}`}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Applications</span>
            </button>

            {/* Quick action buttons */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-950/25 p-0.5 rounded border border-slate-800/30 shrink-0">
              <button onClick={() => openApp("thunar")} className="p-1 px-2 rounded hover:bg-slate-700/20 text-xs flex items-center gap-1">
                <Folder className="h-3.5 w-3.5 text-amber-500 fill-amber-500/10" /> Files
              </button>
              <button onClick={() => setIsSearchOpen(true)} className="p-1 px-2 rounded hover:bg-slate-700/20 text-xs flex items-center gap-1">
                <Search className="h-3.5 w-3.5 text-slate-300" /> Search
              </button>
              <button onClick={() => openApp("terminal")} className="p-1 px-2 rounded hover:bg-slate-700/20 text-xs flex items-center gap-1">
                <Terminal className="h-3.5 w-3.5 text-emerald-400" /> Terminal
              </button>
              <button onClick={() => openApp("assistant")} className="p-1 px-2 rounded hover:bg-slate-700/20 text-xs flex items-center gap-1">
                <Bot className="h-3.5 w-3.5 text-purple-400" /> AI Assistant
              </button>
            </div>

            {/* Task Active Windows - Styled in high fidelity */}
            <div className="hidden lg:flex items-center gap-1.5 overflow-x-auto min-w-0 max-w-md shrink px-1">
              {windows.map((w) => {
                const isActive = w.zIndex === activeZIndex && !w.isMinimized;
                return (
                  <button
                    key={w.id}
                    onClick={() => {
                      if (w.isMinimized) {
                        toggleMinimize(w.id);
                      } else if (w.zIndex === activeZIndex) {
                        toggleMinimize(w.id);
                      } else {
                        bringToFront(w.id);
                      }
                    }}
                    className={`px-3 h-7 rounded text-[11px] flex items-center gap-2 cursor-pointer transition-all border shrink-0 ${
                      isActive
                        ? "bg-indigo-600 border-indigo-400 text-white font-semibold shadow-inner"
                        : "bg-[#3a3a3a] border-[#555] hover:bg-[#464646] text-slate-200"
                    }`}
                  >
                    <div className={`w-2.5 h-2.5 rounded-sm shrink-0 ${isActive ? "bg-indigo-300 animate-pulse" : "bg-indigo-500"}`} />
                    <span className="truncate max-w-[80px]">{w.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Panel center workspace toggler  */}
          <div className="flex items-center gap-1 bg-slate-950/25 p-0.5 rounded border border-slate-800/20 shrink-0">
            {Array.from({ length: settings.workspacesCount }).map((_, idx) => {
              const isCurrent = settings.activeWorkspace === idx;
              return (
                <button
                  key={idx}
                  onClick={() => setSettings((s) => ({ ...s, activeWorkspace: idx }))}
                  className={`px-2.5 py-1 text-[11px] rounded transition-all font-semibold ${
                    isCurrent ? activeTheme.workspaceActive : `text-slate-400 hover:text-white ${activeTheme.workspaceButton}`
                  }`}
                >
                  Workspace {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Panel right indicators */}
          <div className="flex items-center gap-3 shrink-0 text-xs">
            <div className="hidden md:flex items-center gap-1 opacity-70">
              <Volume2 className="h-3.5 w-3.5 text-indigo-400" /> {settings.volume}%
            </div>
            <div className="hidden md:flex items-center gap-1 opacity-70">
              <BatteryCharging className="h-3.5 w-3.5 text-emerald-400" /> 100%
            </div>

            {/* Clickable clock triggers Calendar Widget */}
            <button
              onClick={() => setShowCalendar(!showCalendar)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-slate-700/20 text-indigo-350 cursor-pointer text-xs"
            >
              <Clock className="h-3.5 w-3.5 text-sky-400 animate-pulse" />
              <span className="font-mono text-xs">{currentDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
            </button>

            {/* Notification Center Trigger */}
            <button
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className={`relative p-1.5 rounded hover:bg-slate-700/20 transition-colors ${isNotificationsOpen ? 'text-sky-400' : 'text-slate-400'}`}
            >
              <Bell className="h-4 w-4" />
              {notifications.some(n => !n.read) && (
                <span className="absolute top-1 right-1.5 w-2 h-2 bg-rose-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.8)]"></span>
              )}
            </button>
          </div>
        </header>
      )}

      {/* Central Screen Area for desktop shortcuts, widget folders and windows render */}
      <main className="flex-1 min-h-0 relative z-20 overflow-hidden">
        {/* Desktop Shortcuts grid columns left aligned */}
        <div className="absolute top-6 left-6 grid grid-cols-1 gap-4 z-10 w-24">
          {[
            { id: "thunar" as AppId, name: "FileSystem" },
            { id: "terminal" as AppId, name: "Terminal" },
            { id: "assistant" as AppId, name: "Xfce-AI" },
            { id: "minesweeper" as AppId, name: "Mines" },
            { id: "settings" as AppId, name: "Settings" },
          ].map((sc) => (
            <button
              key={sc.id}
              onDoubleClick={() => openApp(sc.id)}
              onTouchEnd={() => openApp(sc.id)} // Touch support
              className="flex flex-col items-center justify-center p-2 rounded-lg cursor-pointer bg-slate-950/5 hover:bg-slate-950/20 active:bg-slate-950/35 border border-transparent hover:border-slate-700/10 group select-none transition-all w-20 text-center"
            >
              <div className="p-2.5 rounded bg-slate-950/30 shadow group-hover:scale-105 transition-all outline-none border border-slate-700/10 select-none">
                {getShortcutIcon(sc.id)}
              </div>
              <span className="text-[10px] font-semibold text-slate-100 font-sans tracking-wide mt-1 text-shadow group-hover:text-white drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.9)] max-w-full truncate px-0.5">
                {sc.name}
              </span>
            </button>
          ))}
        </div>

        {/* Dynamic Desktop Widgets */}
        <DesktopWidgets widgets={widgets} setWidgets={setWidgets} theme={settings.theme} />

        {/* Snap Preview Overlay */}
        <AnimatePresence>
          {snapPreview && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className={`absolute z-30 bg-sky-500/20 border-2 border-sky-400/50 backdrop-blur-sm pointer-events-none rounded-lg ${
                snapPreview === 'left' ? 'left-0 top-0 bottom-0 w-1/2' :
                snapPreview === 'right' ? 'right-0 top-0 bottom-0 w-1/2' :
                'inset-0'
              }`}
            />
          )}
        </AnimatePresence>

        {/* Windows Rendering canvas */}
        <AnimatePresence>
          {windows
            .filter((w) => !w.isMinimized)
            .map((w) => {
              const isWinActive = w.zIndex === activeZIndex;
              return (
                <motion.div
                  key={w.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  onClick={() => bringToFront(w.id)}
                  style={{
                    position: "absolute",
                    top: w.isMaximized ? 0 : w.y,
                    left: w.isMaximized ? 0 : w.x,
                    width: w.isMaximized ? "100%" : w.width,
                    height: w.isMaximized ? "100%" : w.height,
                    zIndex: w.zIndex,
                  }}
                  className={`flex flex-col select-none shadow-2xl relative border ${activeTheme.windowBorder} ${
                    isWinActive ? "border-sky-500/40" : "border-slate-800/80"
                  }`}
                >
                  {/* Window title header */}
                  <div
                    onMouseDown={(e) => handleDragStart(e, w.id)}
                    onDoubleClick={() => toggleMaximize(w.id)}
                    className={`h-9 px-3 flex items-center justify-between border-b cursor-move shrink-0 select-none ${activeTheme.windowHeader}`}
                  >
                    <span className="text-xs font-bold font-display select-none pointer-events-none truncate max-w-[70%]">
                      {w.title}
                    </span>

                    {/* Window Controls (Minimize, Maximize, Close) */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMinimize(w.id);
                        }}
                        className="p-1 hover:bg-slate-700/20 active:bg-slate-700/40 text-slate-400 hover:text-slate-200 rounded"
                        title="Minimize"
                      >
                        <Minimize2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMaximize(w.id);
                        }}
                        className="p-1 hover:bg-slate-700/20 active:bg-slate-700/40 text-slate-400 hover:text-slate-200 rounded"
                        title="Maximize"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          closeWindow(w.id);
                        }}
                        className="p-1 hover:bg-rose-500/10 active:bg-rose-500/30 text-rose-500"
                        title="Close File"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Windows body contents */}
                  <div className="flex-1 min-h-0 relative select-text cursor-default overflow-hidden">
                    {renderAppContent(w)}
                  </div>

                  {/* Corners resize bottom handle (hidden if maximized) */}
                  {!w.isMaximized && (
                    <div
                      onMouseDown={(e) => handleResizeStart(e, w.id)}
                      className="absolute bottom-0 right-0 w-4 h-4 bg-transparent cursor-se-resize flex items-center justify-center pointer-events-auto"
                      title="Resize Drag"
                    >
                      <div className="w-1.5 h-1.5 border-r border-b border-gray-500 mr-0.5 mb-0.5" />
                    </div>
                  )}
                </motion.div>
              );
            })}
        </AnimatePresence>

        {/* Whisker App list menu block */}
        <AnimatePresence>
          {isWhiskerOpen && (
            <WhiskerMenu
              apps={ALL_APPS}
              openApp={openApp}
              closeMenu={() => setIsWhiskerOpen(false)}
              userEmail="drlizabhola@gmail.com"
              theme={settings.theme}
            />
          )}
        </AnimatePresence>

        {/* Calendar popup modal */}
        <AnimatePresence>
          {showCalendar && (
            <div
              className={`absolute top-12 right-4 p-4 rounded-xl border shadow-2xl bg-slate-900 border-slate-750 text-slate-100 w-64 select-none z-50 font-sans text-xs flex flex-col justify-center animate-in fade-in zoom-in-95 duration-100`}
              style={{
                backgroundColor: settings.theme === "solarized-light" ? "#fdf6e3" : undefined,
                color: settings.theme === "solarized-light" ? "#586e75" : undefined,
                borderColor: settings.theme === "solarized-light" ? "#cbd5e1" : undefined,
              }}
            >
              <div className="flex justify-between items-center mb-3">
                <span className="font-bold text-sky-400 capitalize" style={{ color: settings.theme === "solarized-light" ? "#268bd2" : undefined }}>
                  {currentDate.toLocaleDateString([], { month: "long", year: "numeric" })}
                </span>
                <button
                  onClick={() => setShowCalendar(false)}
                  className="p-1 hover:bg-slate-800/10 rounded"
                >
                  <X className="h-4 w-4 text-rose-500" />
                </button>
              </div>

              {/* Grid 7 Columns for Days header */}
              <div className="grid grid-cols-7 gap-1 text-center font-bold text-[10px] text-gray-500 mb-1.5">
                {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                  <span key={i}>{d}</span>
                ))}
              </div>

              {/* Day dates mapping cells */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {Array.from({ length: 31 }).map((_, dIdx) => {
                  const day = dIdx + 1;
                  const isToday = currentDate.getDate() === day;
                  return (
                    <span
                      key={dIdx}
                      className={`p-1.5 rounded-full block text-[10px] font-semibold ${
                        isToday ? "bg-sky-500 text-white font-bold" : "hover:bg-slate-700/10"
                      }`}
                    >
                      {day}
                    </span>
                  );
                })}
              </div>

              <div className="border-t border-slate-800 mt-3 pt-3 flex items-center justify-between text-[11px] text-gray-500">
                <span>San Jose, CA Timezone</span>
                <button
                  onClick={() => setShowCalendar(false)}
                  className="text-sky-500 font-bold hover:underline"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </AnimatePresence>
        {/* Global Search Overlay */}
        <GlobalSearch
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          apps={ALL_APPS}
          openApp={openApp}
          theme={settings.theme}
        />

        {/* Notification Center */}
        <NotificationCenter
          isOpen={isNotificationsOpen}
          onClose={() => setIsNotificationsOpen(false)}
          notifications={notifications}
          setNotifications={setNotifications}
          theme={settings.theme}
        />

        {/* Keyboard Task Switcher Overlay (Alt + Tab / q / \) */}
        <AltTabSwitcher
          windows={windows}
          bringToFront={bringToFront}
          setWindows={setWindows}
          theme={settings.theme}
        />

      </main>

      {/* Panel Bottom layout (default Xfce style) */}
      {settings.panelPosition === "bottom" && (
        <footer
          className={`h-11 px-3 border-t flex items-center justify-between pointer-events-auto select-none grow-0 shrink-0 select-none z-40 ${activeTheme.panelBg}`}
          style={{ opacity: settings.panelOpacity }}
        >
          {/* Panel left */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {/* Whisker menu toggle button */}
            <button
              onClick={() => setIsWhiskerOpen(!isWhiskerOpen)}
              className={`p-1.5 px-3 rounded hover:bg-slate-700/25 flex items-center gap-1.5 font-display font-bold text-xs cursor-pointer border transition-all shrink-0 ${activeTheme.whiskerButton}`}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Applications</span>
            </button>

            {/* Quick action buttons */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-950/25 p-0.5 rounded border border-slate-800/30 shrink-0">
              <button onClick={() => openApp("thunar")} className="p-1 px-2 rounded hover:bg-slate-700/20 text-xs flex items-center gap-1 text-slate-300">
                <Folder className="h-3.5 w-3.5 text-amber-500 fill-amber-500/10" /> Files
              </button>
              <button onClick={() => openApp("terminal")} className="p-1 px-2 rounded hover:bg-slate-700/20 text-xs flex items-center gap-1 text-slate-300">
                <Terminal className="h-3.5 w-3.5 text-emerald-400" /> Terminal
              </button>
              <button onClick={() => openApp("assistant")} className="p-1 px-2 rounded hover:bg-slate-700/20 text-xs flex items-center gap-1 text-slate-300">
                <Bot className="h-3.5 w-3.5 text-purple-400" /> AI Assistant
              </button>
            </div>

            {/* Task Active Windows - Styled in high fidelity */}
            <div className="hidden lg:flex items-center gap-1.5 overflow-x-auto min-w-0 max-w-md shrink px-1">
              {windows.map((w) => {
                const isActive = w.zIndex === activeZIndex && !w.isMinimized;
                return (
                  <button
                    key={w.id}
                    onClick={() => {
                      if (w.isMinimized) {
                        toggleMinimize(w.id);
                      } else if (w.zIndex === activeZIndex) {
                        toggleMinimize(w.id);
                      } else {
                        bringToFront(w.id);
                      }
                    }}
                    className={`px-3 h-7 rounded text-[11px] flex items-center gap-2 cursor-pointer transition-all border shrink-0 ${
                      isActive
                        ? "bg-indigo-600 border-indigo-400 text-white font-semibold shadow-inner"
                        : "bg-[#3a3a3a] border-[#555] hover:bg-[#464646] text-slate-200"
                    }`}
                  >
                    <div className={`w-2.5 h-2.5 rounded-sm shrink-0 ${isActive ? "bg-indigo-300 animate-pulse" : "bg-indigo-500"}`} />
                    <span className="truncate max-w-[80px]">{w.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Panel center workspace toggler */}
          <div className="flex items-center gap-1 bg-slate-950/25 p-0.5 rounded border border-slate-800/20 shrink-0 mx-2">
            {Array.from({ length: settings.workspacesCount }).map((_, idx) => {
              const isCurrent = settings.activeWorkspace === idx;
              return (
                <button
                  key={idx}
                  onClick={() => setSettings((s) => ({ ...s, activeWorkspace: idx }))}
                  className={`px-2.5 py-1 text-[11px] rounded transition-all font-semibold ${
                    isCurrent ? activeTheme.workspaceActive : `text-slate-400 hover:text-white ${activeTheme.workspaceButton}`
                  }`}
                >
                  Workspace {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Panel right indicators */}
          <div className="flex items-center gap-3 shrink-0 text-xs">
            <div className="hidden md:flex items-center gap-1 opacity-70">
              <Volume2 className="h-3.5 w-3.5 text-indigo-400" /> {settings.volume}%
            </div>
            <div className="hidden md:flex items-center gap-1 opacity-70">
              <BatteryCharging className="h-3.5 w-3.5 text-emerald-400" /> 100%
            </div>

            {/* Clickable clock triggers Calendar Widget */}
            <button
              onClick={() => setShowCalendar(!showCalendar)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-slate-700/20 text-indigo-350 cursor-pointer text-xs"
            >
              <Clock className="h-3.5 w-3.5 text-sky-400 animate-pulse" />
              <span className="font-mono text-xs">{currentDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}
