# 🖥️ vdesk: The Next-Gen Agentic Linux Desktop Sandbox

---

<div align="center">
  <img src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&h=450&q=80" alt="vdesk Linux Sandbox Hero" style="border-radius: 12px; margin-bottom: 20px; border: 1px solid rgba(255,255,255,0.15);" />
</div>

<div align="center">
  
  [![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=Vite&logoColor=white)]()
  [![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=TypeScript&logoColor=white)]()
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=Tailwind-CSS&logoColor=white)]()
  [![Gemini 3.5](https://img.shields.io/badge/Google_Gemini-8E44AD?style=for-the-badge&logo=Google-Gemini&logoColor=white)]()

  ### Comprehensive, secure agentic desktop automation workspace with hot-swappable LLM profiles, connection handshake health checkers, keyboard navigations, and direct computer-use pipeline triggers.
</div>

---

## 🗺️ System & Handshake Infographics

### 1. Unified Multi-LLM Handshake Router Architecture
Below is the data stream map representing how vdesk delegates system actions, verifies API connections, and allows modular LLM swapping securely, hiding sensitive credentials inside the proxy server context.

```
       +-------------------------------------------------------------+
       |                     vdesk Client Sandbox                    |
       |  [User Prompt] ----> [Prune Context (3K Word Buffer)]       |
       +-------------------------------+-----------------------------+
                                       |
                                       v
                     +-----------------------------------+
                     |  Multi-LLM Handshake Orchestrator |
                     |  - Live Health Handshake Pinger   |
                     |  - Presets (Gemini, LLaMA, GPT)   |
                     +-----------------+-----------------+
                                       |
   +-----------------------------------+-----------------------------------+
   | (Offloaded Backend Proxied Fetch Interface)                           |
   v                                                                       v
+-----------------------------+                                 +-----------------------------+
|    Google Gemini Portal     |                                 |   Custom Open-Weights Hub   |
|   `gemini-3.5-flash`        |                                 |    e.g. OpenAI, DeepSeek,   |
|   `gemini-1.5-pro`          |                                 |    or Local LLaMA (Ollama)  |
+--------------+--------------+                                 +--------------+--------------+
               |                                                               |
               v                                                               v
+---------------------------------------------------------------------------------------------+
|                                     Server Route Proxy                                      |
|                             Host Ingress Routing (Port 3000)                                |
+----------------------------------------------+----------------------------------------------+
                                               | (Validates /API Response Payload)
                                               v
+---------------------------------------------------------------------------------------------+
|                                      vdesk Executor                                         |
|  [LAUNCH_APP] ---- [WRITE_FILE] ---- [EXEC_TERMINAL] ---- [CHANGE_THEME] ---- [NOTIFY]      |
+---------------------------------------------------------------------------------------------+
```

---

### 2. Desktop Automation Execution Lifecycle
This infographic maps how actions inside an LLM's markdown response are parsed and executed inside the sandboxed environment.

```
                  +------------------------------------+----> [Render Markdown Text]
                  |                                    |
   +--------------+-----+                      +-------v------------+
   |   Xfce-AI Assistant |                      |  Regex Directive   |
   |   Parsed Output     +---------------------->  Action Extractor  |
   +--------------------+                      +-------+------------+
                                                       |
                                                       | (Triggers IPC Events)
                                                       v
                         +-----------------------------------------------------------+
                         |                    Desktop Event Loop                     |
                         +-----------------------------+-----------------------------+
                         |  - [LAUNCH_APP]             | Spawn simulated workspace   |
                         |  - [WRITE_FILE]             | Virtual File System Node    |
                         |  - [EXEC_TERMINAL]          | Pseudo-terminal session     |
                         |  - [CHANGE_THEME]           | System UI styling trigger   |
                         |  - [NOTIFY]                 | Notification banner alert   |
                         +-----------------------------+-----------------------------+
```

---

## ✨ Features & Software Suite

`vdesk` is fully equipped with system applications built with lightweight Xfce design principles:

*   **🔒 Xfce-AI Assistant & LLM Hub:**
    *   **Hot-Swappable Presets:** Swap between Google Gemini 3.5 Flash, 1.5 Pro, LLaMA 3 via Ollama, GPT-4o, or Custom Endpoints effortlessly.
    *   **Health and Latency Ping Check:** Real-time speed monitor to check link connectivity and connection timing in milliseconds.
    *   **Secure Action Triggers:** Execution models that safely translate high-level requests into app launches, file configurations, and multi-command executions.
    *   **Pruned Timeline Buffer:** Keeps contexts within strict word bounds to ensure low-latency performance.
*   **⌨️ Alt-Tab Task Switcher Overlays:**
    *   Cycle active workflows instantly via keyboard short-keys (`Alt+Tab`, `Alt+q`, `Alt+\`) complete with minimized badges.
*   **📂 Thunar File Manager:**
    *   Drag-and-drop hierarchy, click-to-edit mouse helpers, delete safeguards, file details widgets, and custom text configuration creators.
*   **📟 Xfce Terminal:**
    *   Run rich operations, inspect configuration parameters, write Python programs with the mock runner, use custom developer palettes, and query terminal AI helpers.
*   **📝 Mousepad Editor:**
    *   Lightweight rich drafting, direct filesystem write configurations, and instant file saving.
*   **🌐 Chromium Browser:**
    *   Interactive navigation, simulated developer news, and bookmark managers.
*   **⚙️ System Settings:**
    *   Interactive wallpaper selection, top/bottom panel positions, workspace partitions, volume control, and screen brightness sliders.
*   **🩺 Task Manager:**
    *   Live process monitor with diagnostic graphs, memory charts, and termination logs.
*   **🎮 Minesweeper & 🎵 Media Player:**
    *   Satisfying recreational puzzles and ambient tracks.

---

## ⌨️ Integrated Hotkeys

Navigate `vdesk` like a seasoned professional:

| Shortcut | Description | Interaction Behavior |
|---|---|---|
| <kbd>Alt</kbd> + <kbd>Tab</kbd> | **Alt-Tab Task Switcher** | Opens overlay switcher; tap `Tab` to cycle MRU. |
| <kbd>Alt</kbd> + <kbd>q</kbd> | **Quick Switcher Profile** | Left hand alternate trigger to cycle tasks. |
| <kbd>Alt</kbd> + <kbd>\</kbd> | **Backup Cycle** | Direct cycle backup key trigger layout. |
| <kbd>Ctrl</kbd> + <kbd>Space</kbd> | **Global Search Inspector** | Opens dynamic app locator and quick launcher. |
| <kbd>Esc</kbd> | **Close Swappers** | Closes Task switch overlay or Search inspectors. |

---

## 🚀 Quick Local Setup

Follow these simple steps to run this desktop container app on your local machine:

### 1. Prerequisites
Ensure you have **Node.js** (v18 or higher recommended) installed.

### 2. Install Dependencies
Run the installation script in the root directory:
```bash
npm install
```

### 3. Add Connection Credentials
Create a `.env` or edit `.env.local` to securely insert your secret key, allowing official Google integration:
```env
GEMINI_API_KEY=your_actual_google_ai_studio_key_here
```

### 4. Boot Dev Server
Launch your local web server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) inside your web browser to play!

---

<div align="center">
  <p style="opacity: 0.75; font-size: 11px; font-family: monospace;">
    vdesk © 2026. Made with Google AI Studio. Designed for fast and premium computer use automation.
  </p>
</div>
