export type AppId =
  | "terminal"
  | "thunar"
  | "mousepad"
  | "browser"
  | "assistant"
  | "minesweeper"
  | "settings"
  | "taskmanager";

export interface DesktopApp {
  id: AppId;
  name: string;
  category: "Accessories" | "Development" | "Multimedia" | "System" | "Games" | "Settings";
  shortDesc: string;
  icon: string; // lucide icon identifier
}

export interface DesktopWindow {
  id: string;
  appId: AppId;
  title: string;
  isMinimized: boolean;
  isMaximized: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  params?: any; // Extra parameters parameters (e.g. initial file path for Thunar, or text content for mousepad)
}

export type VdeskTheme = "xfce-dark" | "solarized-light" | "nord" | "classic-teal" | "neon-cyber";

export interface DesktopSettings {
  wallpaper: string;
  theme: VdeskTheme;
  panelPosition: "top" | "bottom";
  panelOpacity: number;
  activeWorkspace: number;
  workspacesCount: number;
  volume: number;
  brightness: number;
}

export interface FileSystemItem {
  name: string;
  type: "file" | "directory";
  content?: string;
  size?: number; // bytes
  mimeType?: string;
}

export interface FileSystem {
  [path: string]: {
    items: FileSystemItem[];
  };
}

export interface TerminalLine {
  id: string;
  text: string;
  type: "input" | "output" | "error" | "system";
}

export interface ChatMessage {
  id: string;
  sender: "user" | "assistant" | "system";
  text: string;
  timestamp: string;
}
