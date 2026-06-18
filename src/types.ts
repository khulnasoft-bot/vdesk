export type VdeskTheme = "xfce-dark" | "solarized-light" | "nord" | "classic-teal" | "neon-cyber";

export type AppId = 
  | "terminal" 
  | "thunar" 
  | "mousepad" 
  | "browser" 
  | "assistant" 
  | "minesweeper" 
  | "settings" 
  | "taskmanager" 
  | "mediaplayer"
  | "global-search";

export interface DesktopApp {
  id: AppId;
  name: string;
  category: "System" | "Accessories" | "Development" | "Multimedia" | "Games" | "Settings" | string;
  shortDesc: string;
  icon: string;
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
  params?: any;
}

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
  mimeType?: string;
  size?: number;
}

export interface FileSystemFolder {
  items: FileSystemItem[];
}

export interface FileSystem {
  [path: string]: FileSystemFolder;
}

export interface TerminalLine {
  id: string;
  text: string;
  type: "input" | "output" | "error" | "system" | string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "assistant" | "system";
  text: string;
  timestamp: string;
}

export interface DesktopWidget {
  id: string;
  type: "clock" | "notes" | "system";
  x: number;
  y: number;
  content?: string;
}

export type WidgetType = "clock" | "notes" | "system";

export interface DesktopNotification {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  timestamp: string;
  read: boolean;
}

// Unified LLM Connection Handshake Configuration
export interface LLMConfig {
  provider: "gemini" | "custom";
  endpoint: string;
  apiKey: string;
  model: string;
  temperature: number;
  systemInstruction: string;
  autoExecute: boolean;
  maxTokenLimit?: number;
}
