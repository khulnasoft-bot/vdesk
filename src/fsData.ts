import { FileSystem, FileSystemItem } from "./types";

export const INITIAL_FILESYSTEM: FileSystem = {
  "/": {
    items: [
      { name: "home", type: "directory" },
      { name: "etc", type: "directory" },
      { name: "var", type: "directory" },
    ],
  },
  "/etc": {
    items: [
      { name: "version.txt", type: "file", content: "vdesk version 2.4.0 (lunar-xfce-flavor)", mimeType: "text/plain", size: 40 },
      { name: "hostname", type: "file", content: "vdesk-sandbox", mimeType: "text/plain", size: 13 },
    ],
  },
  "/var": {
    items: [
      { name: "log", type: "directory" },
    ],
  },
  "/var/log": {
    items: [
      { name: "syslog", type: "file", content: "[2026-05-21 12:00:00] Booting vdesk Desktop Environment...\n[2026-05-21 12:00:02] Loading Xfce Window Manager (xfwm4)\n[2026-05-21 12:00:03] Starting dbus services\n[2026-05-21 12:00:04] Mounting virtual sandboxed filesystem Thunar v4.18\n[2026-05-21 12:00:05] Gemini AI background server: CONNECTED", mimeType: "text/plain", size: 310 },
    ],
  },
  "/home": {
    items: [
      { name: "user", type: "directory" },
    ],
  },
  "/home/user": {
    items: [
      { name: "Desktop", type: "directory" },
      { name: "Documents", type: "directory" },
      { name: "Downloads", type: "directory" },
      { name: "Pictures", type: "directory" },
      { name: "Projects", type: "directory" },
      { name: ".config", type: "directory" },
      { name: ".local", type: "directory" },
      { name: ".cache", type: "directory" },
    ],
  },
  "/home/user/.config": {
    items: [
      { name: "vdesk", type: "directory" },
      { name: "xfce4", type: "directory" }
    ],
  },
  "/home/user/.config/vdesk": {
    items: [
      { name: "vdesk.conf", type: "file", content: "# vdesk configuration\n\n[desktop]\nwallpaper=Xfce Deep Cobalt\nlayout=classic\n\n[xdg]\nbase_dir_supported=true", mimeType: "text/plain", size: 90 }
    ],
  },
  "/home/user/.config/xfce4": {
    items: [
      { name: "panel", type: "directory" },
      { name: "xfconf", type: "directory" }
    ],
  },
  "/home/user/.config/xfce4/panel": {
    items: [
      { name: "launcher-5", type: "directory" }
    ],
  },
  "/home/user/.config/xfce4/panel/launcher-5": {
    items: [
      { name: "123456789.desktop", type: "file", content: "[Desktop Entry]\nVersion=1.0\nType=Application\nName=Custom Script\nComment=Runs my custom command\nExec=/home/user/bin/my-custom-script.sh\nIcon=/home/user/pictures/icons/custom-logo.png\nTerminal=false\nStartupNotify=false", mimeType: "text/plain", size: 215 }
    ],
  },
  "/home/user/.config/xfce4/xfconf": {
    items: [
      { name: "xfce-perchannel-xml", type: "directory" }
    ],
  },
  "/home/user/.config/xfce4/xfconf/xfce-perchannel-xml": {
    items: [
      { name: "xfce4-panel.xml", type: "file", content: "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<channel name=\"xfce4-panel\" version=\"1.0\">\n  <property name=\"panels\" type=\"array\">\n    <value type=\"int\" value=\"1\"/>\n  </property>\n  <property name=\"panel-1\" type=\"empty\">\n    <property name=\"position\" type=\"string\" value=\"p=6;x=0;y=0\"/>\n    <property name=\"plugin-ids\" type=\"array\">\n      <value type=\"int\" value=\"1\"/> <!-- Whisker Menu -->\n      <value type=\"int\" value=\"2\"/> <!-- Custom Launcher -->\n    </property>\n  </property>\n</channel>", mimeType: "text/xml", size: 480 }
    ],
  },
  "/home/user/.local": {
    items: [
      { name: "share", type: "directory" },
      { name: "state", type: "directory" },
      { name: "bin", type: "directory" },
    ],
  },
  "/home/user/.local/share": {
    items: [],
  },
  "/home/user/.local/state": {
    items: [],
  },
  "/home/user/.local/bin": {
    items: [],
  },
  "/home/user/.cache": {
    items: [],
  },
  "/home/user/Desktop": {
    items: [
      { name: "Welcome.txt", type: "file", content: "Welcome to vdesk Virtual Desktop!\n\nThis is a customized in-browser desktop template inspired by Linux and Xfce.\n\nDouble click Thunar File Manager, open Mousepad editor to write code, test terminal commands, or ask the Gemini-powered Assistant (Xfce-AI) to create automation scripts.\n\nEnjoy customizing your own desktop experience!", mimeType: "text/plain", size: 330 },
      { name: "System_Spec.txt", type: "file", content: "OS: vdesk Linux v2.4.0-Xfce\nHost: AI Studio Sandbox x86_64\nKernel: 6.8.0-sandboxed-express\nDE: Xfce 4.18\nWM: Xfwm4\nShell: bash-sim v5.2\nVisual Palette: Nord, Solarized, Cyber, Classic\nAI-Core: Gemini-3.5-Flash (Server Proxy)", mimeType: "text/plain", size: 240 },
    ],
  },
  "/home/user/Documents": {
    items: [
      { name: "todo_list.md", type: "file", content: "# vdesk Future Enhancements\n\n- [x] Create fluid window drag & resize mechanics\n- [x] Implement multi-workspace Xfce panel\n- [x] Link Thunar direct-open MIME-types to Mousepad\n- [x] Write retro interactive Minesweeper in-DE game\n- [ ] Persist mock changes via localStorage sync\n- [ ] Integrate custom user profile avatars", mimeType: "text/plain", size: 290 },
      { name: "ideas.txt", type: "file", content: "- Start a podcast about browser-based Linux templates.\n- Develop an ASCII graphic renderer inside Xfce Terminal.\n- Use the terminal 'ai' command to write scripts automatically.", mimeType: "text/plain", size: 190 },
    ],
  },
  "/home/user/Downloads": {
    items: [
      { name: "sample_script.js", type: "file", content: "// Simulated JavaScript execution node\nconst message = 'Hello from sandboxed vdesk shell!';\nconsole.log(message);\n\nfunction getSystemLoad() {\n  return Math.random() * 100;\n}", mimeType: "text/plain", size: 175 },
    ],
  },
  "/home/user/Pictures": {
    items: [
      { name: "ascii-star.txt", type: "file", content: "      *\n     ***\n    *****\n   *******\n  *********\n     ***\n     ***\nvdesk Retro Graphics System", mimeType: "text/plain", size: 110 },
    ],
  },
  "/home/user/Projects": {
    items: [
      { name: "hello.py", type: "file", content: "def main():\n    print(\"Hello World from Python in vdesk terminal!\")\n\nif __name__ == '__main__':\n    main()", mimeType: "text/plain", size: 104 },
    ],
  },
};

export const DESKTOP_WALLPAPERS = [
  { id: "nature", name: "Alpine Minimalist", value: "linear-gradient(to bottom right, #0f172a, #1e1b4b, #2e1065)" },
  { id: "aurora", name: "Nordic Lights", value: "linear-gradient(to top, #020617, #0f172a, #064e3b, #047857)" },
  { id: "cyber", name: "Cyberpunk Alley", value: "linear-gradient(to top left, #581c87, #030712, #6b21a8)" },
  { id: "sunset", name: "Solitude Sunset", value: "linear-gradient(135deg, #f97316 10%, #ec4899 50%, #2e1065 100%)" },
  { id: "classic", name: "Xfce Deep Cobalt", value: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)" },
  { id: "minimal", name: "Solarized Dust", value: "linear-gradient(to bottom, #fdf6e3, #eee8d5)" },
];
