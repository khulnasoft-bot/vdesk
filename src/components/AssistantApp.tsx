import React, { useState, useRef, useEffect } from "react";
import { 
  Bot, 
  Send, 
  Sparkles, 
  HelpCircle, 
  FilePlus, 
  Code, 
  Settings, 
  Sliders, 
  Shield, 
  Play, 
  Check, 
  Trash2, 
  Globe, 
  Database, 
  Terminal, 
  CheckCircle2, 
  Volume2, 
  Palette,
  Bell,
  Eye,
  Info,
  X,
  RefreshCw,
  Cpu,
  CornerDownLeft,
  Wifi,
  Activity,
  Zap
} from "lucide-react";
import { ChatMessage, VdeskTheme, FileSystem, AppId, DesktopSettings, LLMConfig } from "../types";
import { 
  getStoredLLMConfig, 
  saveStoredLLMConfig, 
  LLM_PRESETS, 
  testLLMHandshake, 
  pruneConversationTimeline, 
  queryActiveLLM 
} from "../lib/llm";

// Supported theme types for auto-type conversions
type WorkspaceTheme = "xfce-dark" | "solarized-light" | "nord" | "classic-teal" | "neon-cyber";

interface AssistantAppProps {
  theme: VdeskTheme;
  fileSystem: FileSystem;
  setFileSystem: (fs: FileSystem) => void;
  openApp?: (appId: AppId, params?: any) => void;
  addNotification?: (title: string, message: string, type?: "info" | "success" | "warning" | "error") => void;
  setSettings?: React.Dispatch<React.SetStateAction<DesktopSettings>>;
}

interface ParsedAction {
  type: "terminal" | "write_file" | "launch_app" | "notify" | "change_theme";
  raw: string;
  payload: string;
  desc: string;
  executed: boolean;
}

export default function AssistantApp({ 
  theme, 
  fileSystem, 
  setFileSystem, 
  openApp, 
  addNotification, 
  setSettings 
}: AssistantAppProps) {
  // Load model connection Profiles from unified storage module
  const [modelConfig, setModelConfig] = useState<LLMConfig>(() => {
    return getStoredLLMConfig();
  });

  const [handshakeStatus, setHandshakeStatus] = useState<{ testing: boolean; latency?: number; error?: string } | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const stored = localStorage.getItem("vdesk_assistant_messages");
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: "welcome",
        sender: "assistant",
        text: "Hello! I am **Xfce-AI**, your advanced system automation agent.\n\nI run inside your sandboxed graphical environment. I can help you answer engineering questions, write files directly, launch apps, and execute terminal workflows.\n\nNow equipped with **Secure Computer Use Capability**, I can trigger actions directly based on your requirements! Click the **Handshake Configuration** cog (⚙️) on top to select beautiful preset LLM profiles (Gemini, LLaMA, GPT, etc.), test link speeds, or enter custom routers.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ];
  });

  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [executedActions, setExecutedActions] = useState<Record<string, boolean>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Persistence triggers
  useEffect(() => {
    saveStoredLLMConfig(modelConfig);
  }, [modelConfig]);

  useEffect(() => {
    localStorage.setItem("vdesk_assistant_messages", JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Clean raw action directives from message display text
  const cleanMessageText = (text: string): string => {
    return text
      .split("\n")
      .filter((line) => {
        const trimmed = line.trim();
        return !(
          trimmed.startsWith("[EXEC_TERMINAL]:") ||
          trimmed.startsWith("[WRITE_FILE]:") ||
          trimmed.startsWith("[LAUNCH_APP]:") ||
          trimmed.startsWith("[NOTIFY]:") ||
          trimmed.startsWith("[CHANGE_THEME]:")
        );
      })
      .join("\n")
      .trim();
  };

  // Extract actionable commands from the response
  const parseCommandsFromText = (text: string): ParsedAction[] => {
    const lines = text.split("\n");
    const actions: ParsedAction[] = [];

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("[EXEC_TERMINAL]:")) {
        const payload = trimmed.slice("[EXEC_TERMINAL]:".length).trim();
        actions.push({
          type: "terminal",
          raw: trimmed,
          payload,
          desc: `Simulate shell execution: $ ${payload}`,
          executed: false,
        });
      } else if (trimmed.startsWith("[WRITE_FILE]:")) {
        const payload = trimmed.slice("[WRITE_FILE]:".length).trim();
        const partIdx = payload.indexOf("|");
        const filePath = partIdx !== -1 ? payload.substring(0, partIdx).trim() : payload;
        actions.push({
          type: "write_file",
          raw: trimmed,
          payload,
          desc: `Secure file write to path: ${filePath}`,
          executed: false,
        });
      } else if (trimmed.startsWith("[LAUNCH_APP]:")) {
        const payload = trimmed.slice("[LAUNCH_APP]:".length).trim();
        actions.push({
          type: "launch_app",
          raw: trimmed,
          payload,
          desc: `Launch application workspace: ${payload}`,
          executed: false,
        });
      } else if (trimmed.startsWith("[NOTIFY]:")) {
        const payload = trimmed.slice("[NOTIFY]:".length).trim();
        actions.push({
          type: "notify",
          raw: trimmed,
          payload,
          desc: `Trigger desktop message notification: "${payload}"`,
          executed: false,
        });
      } else if (trimmed.startsWith("[CHANGE_THEME]:")) {
        const payload = trimmed.slice("[CHANGE_THEME]:".length).trim();
        actions.push({
          type: "change_theme",
          raw: trimmed,
          payload,
          desc: `Migrate desktop styling palette to: "${payload}"`,
          executed: false,
        });
      }
    });

    return actions;
  };

  // Run a single action in the sandboxed system
  const executeSandboxAction = (action: ParsedAction, keyId: string) => {
    if (executedActions[keyId]) return;

    try {
      switch (action.type) {
        case "launch_app": {
          const appId = action.payload.toLowerCase().trim() as AppId;
          if (openApp) {
            openApp(appId);
            if (addNotification) {
              addNotification("Sandbox Agent", `Successfully launched ${appId}`, "success");
            }
          }
          break;
        }
        case "notify": {
          if (addNotification) {
            addNotification("Agent Alert", action.payload, "info");
          }
          break;
        }
        case "change_theme": {
          const themeName = action.payload.toLowerCase().trim() as WorkspaceTheme;
          if (setSettings) {
            setSettings((prev) => ({ ...prev, theme: themeName }));
            if (addNotification) {
              addNotification("Aesthetic Shift", `Transformed system theme to ${themeName}`, "success");
            }
          }
          break;
        }
        case "write_file": {
          const partIndex = action.payload.indexOf("|");
          if (partIndex === -1) break;
          const filePath = action.payload.substring(0, partIndex).trim();
          const fileContent = action.payload.substring(partIndex + 1);

          const lastSlash = filePath.lastIndexOf("/");
          if (lastSlash === -1) break;
          const dirPath = filePath.substring(0, lastSlash) || "/";
          const fileName = filePath.substring(lastSlash + 1).trim();

          const folder = fileSystem[dirPath] || { items: [] };
          const updatedItems = folder.items.filter((item) => item.name !== fileName);

          updatedItems.push({
            name: fileName,
            type: "file",
            content: fileContent,
            mimeType: fileName.endsWith(".py")
              ? "text/x-python"
              : fileName.endsWith(".js")
              ? "text/javascript"
              : "text/plain",
            size: fileContent.length,
          });

          setFileSystem({
            ...fileSystem,
            [dirPath]: { items: updatedItems },
          });

          if (addNotification) {
            addNotification("File Written Natively", `Created ${fileName} under ${dirPath}`, "success");
          }
          break;
        }
        case "terminal": {
          const commands = action.payload.split("&&");
          let activeLocalPath = "/home/user";
          let localFsCopy = { ...fileSystem };

          commands.forEach((cmdRaw) => {
            const parts = cmdRaw.trim().split(" ");
            const baseCmd = parts[0];

            if (baseCmd === "cd") {
              const target = parts[1];
              if (target === "..") {
                const upParts = activeLocalPath.split("/").filter(Boolean);
                upParts.pop();
                activeLocalPath = "/" + upParts.join("/");
              } else if (target) {
                activeLocalPath = target.startsWith("/")
                  ? target
                  : activeLocalPath === "/"
                  ? `/${target}`
                  : `${activeLocalPath}/${target}`;
              }
            } else if (baseCmd === "mkdir") {
              const dirName = parts[1];
              if (dirName) {
                const currentDir = localFsCopy[activeLocalPath] || { items: [] };
                if (!currentDir.items.some((i) => i.name === dirName)) {
                  const updatedItems = [...currentDir.items, { name: dirName, type: "directory" as const }];
                  const targetNewDir = activeLocalPath === "/" ? `/${dirName}` : `${activeLocalPath}/${dirName}`;
                  localFsCopy = {
                    ...localFsCopy,
                    [activeLocalPath]: { items: updatedItems },
                    [targetNewDir]: { items: [] },
                  };
                }
              }
            } else if (baseCmd === "touch") {
              const fileName = parts[1];
              if (fileName) {
                const currentDir = localFsCopy[activeLocalPath] || { items: [] };
                if (!currentDir.items.some((i) => i.name === fileName)) {
                  const updatedItems = [
                    ...currentDir.items,
                    {
                      name: fileName,
                      type: "file" as const,
                      content: "# Created via secure agent sandbox computer use\n",
                      size: 48,
                      mimeType: "text/plain",
                    },
                  ];
                  localFsCopy = {
                    ...localFsCopy,
                    [activeLocalPath]: { items: updatedItems },
                  };
                }
              }
            } else if (baseCmd === "rm") {
              const targetName = parts[1];
              if (targetName) {
                const currentDir = localFsCopy[activeLocalPath] || { items: [] };
                const updatedItems = currentDir.items.filter((i) => i.name !== targetName);
                localFsCopy = {
                  ...localFsCopy,
                  [activeLocalPath]: { items: updatedItems },
                };
              }
            }
          });

          setFileSystem(localFsCopy);
          if (addNotification) {
            addNotification("Orchestration Success", "Executed sandboxed shell actions sequence", "success");
          }
          break;
        }
      }

      setExecutedActions((prev) => ({ ...prev, [keyId]: true }));
    } catch (e) {
      console.error("Action execution failure", e);
      if (addNotification) {
        addNotification("Action Refused", `A secure operation error occurred.`, "error");
      }
    }
  };

  // Run all parsed actions for a message
  const executeAllActions = (msgId: string, actions: ParsedAction[]) => {
    actions.forEach((act, idx) => {
      executeSandboxAction(act, `${msgId}-${idx}`);
    });
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) {
      return;
    }

    const userMsg: ChatMessage = {
      id: `${Date.now()}-user`,
      sender: "user",
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: textToSend.trim(),
          systemInstruction: modelConfig.systemInstruction,
          modelConfig: {
            provider: modelConfig.provider,
            endpoint: modelConfig.provider === "custom" ? modelConfig.endpoint : undefined,
            apiKey: modelConfig.provider === "custom" ? modelConfig.apiKey : undefined,
            model: modelConfig.model,
            temperature: modelConfig.temperature,
          },
        }),
      });

      const data = await response.json();
      if (data.error) {
        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}-err`,
            sender: "assistant",
            text: `⚠️ **Handshake Fault:** ${data.error}`,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
      } else {
        const aiResponseText = data.text || "(empty response)";
        const generatedMsgId = `${Date.now()}-ai`;

        setMessages((prev) => [
          ...prev,
          {
            id: generatedMsgId,
            sender: "assistant",
            text: aiResponseText,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);

        // Auto-run sandbox commands if auto-execute is enabled
        const parsed = parseCommandsFromText(aiResponseText);
        if (modelConfig.autoExecute && parsed.length > 0) {
          setTimeout(() => {
            parsed.forEach((act, idx) => {
              executeSandboxAction(act, `${generatedMsgId}-${idx}`);
            });
          }, 600);
        }
      }
    } catch (e: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-err`,
          sender: "assistant",
          text: `⚠️ **Failed to complete handshake:** Check active connections, secrets config or API pathing.`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (actionType: "guide" | "code" | "file") => {
    if (actionType === "guide") {
      handleSendMessage("Analyze this virtual desktop. Output a sequence to create a directory 'Projects' on user Desktop, write an echo script in it, change layout to nord, and launch terminal.");
    } else if (actionType === "code") {
      handleSendMessage("Write a python script 'primes.py' calculating Prime Sieve directly on home user Desktop, trigger a notification banner, and open the code in Mousepad.");
    } else if (actionType === "file") {
      handleSendMessage("Open Minesweeper and then browser apps for gaming and research.");
    }
  };

  const clearHistory = () => {
    if (window.confirm("Are you sure you want to clear your conversation logs?")) {
      setMessages([
        {
          id: "welcome",
          sender: "assistant",
          text: "Logs cleared successfully. Ask me anything to begin automated computer use actions!",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        }
      ]);
      setExecutedActions({});
    }
  };

  // Custom parser to render markdown with elegant codes, boldings and lists correctly
  const renderMarkdownText = (text: string) => {
    const lines = text.split("\n");
    let inCodeBlock = false;
    let codeContent: string[] = [];

    return lines.map((line, lIdx) => {
      if (line.trim().startsWith("```")) {
        if (inCodeBlock) {
          inCodeBlock = false;
          const block = (
            <div key={`code-${lIdx}`} className="bg-slate-950 font-mono text-xs rounded-lg border border-slate-800 p-3.5 my-2.5 overflow-x-auto text-emerald-400 selection:bg-emerald-800 select-all">
              <pre>{codeContent.join("\n")}</pre>
            </div>
          );
          codeContent = [];
          return block;
        } else {
          inCodeBlock = true;
          return null;
        }
      }

      if (inCodeBlock) {
        codeContent.push(line);
        return null;
      }

      let textNode: React.ReactNode = line;
      if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
        textNode = <li className="list-disc ml-5 my-1.5">{line.trim().slice(2)}</li>;
      } else if (line.match(/^\d+\.\s/)) {
        const match = line.match(/^\d+\.\s(.*)/);
        textNode = <li className="list-decimal ml-5 my-1.5">{match ? match[1] : line}</li>;
      }

      if (typeof textNode === "string") {
        const parts = textNode.split("`");
        textNode = parts.map((part, pIdx) => {
          if (pIdx % 2 === 1) {
            return <code key={pIdx} className="bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded text-sky-400 font-mono text-xs font-semibold">{part}</code>;
          }
          const subparts = part.split("**");
          return subparts.map((spart, sIdx) => {
            if (sIdx % 2 === 1) {
              return <strong key={sIdx} className="font-extrabold text-slate-100">{spart}</strong>;
            }
            return spart;
          });
        });
      }

      return (
        <div key={lIdx} className="my-1 leading-6 whitespace-pre-wrap">
          {textNode}
        </div>
      );
    });
  };

  const isSolarized = theme === "solarized-light";

  return (
    <div
      className="flex flex-col h-full bg-[#0f1420] text-slate-300 font-sans select-none overflow-hidden"
      style={{
        backgroundColor: isSolarized ? "#fdf6e3" : undefined,
        color: isSolarized ? "#586e75" : undefined,
      }}
    >
      {/* Assistant App Premium Header */}
      <div 
        className="px-4 py-3 bg-slate-950/40 border-b border-slate-850 flex items-center justify-between shrink-0"
        style={{
          backgroundColor: isSolarized ? "#eee8d5" : undefined,
          borderColor: isSolarized ? "#cbd5e1" : undefined,
        }}
      >
        <div className="flex items-center gap-2">
          <div className="p-1 px-1.5 bg-sky-500/10 border border-sky-400/20 text-sky-450 rounded-md">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-xs font-semibold text-slate-100 font-display flex items-center gap-1.5" style={{ color: isSolarized ? "#073642" : undefined }}>
              Xfce-AI Sandbox Agent
              <span className="text-[9px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono px-1 rounded">SECURE MODE</span>
            </h1>
            <p className="text-[10px] text-slate-400">Sandboxed AI Computer Use Environment</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowConfig(!showConfig)}
            title="Connection Profiles and Configurations"
            className={`p-1.5 rounded transition-all cursor-pointer ${showConfig ? "bg-sky-500/20 text-sky-400" : "hover:bg-slate-850 text-slate-400 hover:text-slate-200"}`}
          >
            <Settings className="h-4 w-4" />
          </button>
          <button
            onClick={clearHistory}
            title="Clear Chat Log"
            className="p-1.5 rounded hover:bg-slate-850 text-slate-400 hover:text-rose-450 transition-all cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      {/* Slide down connection Config profiles */}
      {showConfig && (
        <div 
          className="bg-slate-950/90 border-b border-slate-850 p-4 space-y-4 text-xs font-mono shrink-0 select-all max-h-[80%] overflow-y-auto shadow-inner"
          style={{
            backgroundColor: isSolarized ? "#eee8d5" : undefined,
            borderColor: isSolarized ? "#cbd5e1" : undefined,
            color: isSolarized ? "#073642" : undefined,
          }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-slate-100 font-bold flex items-center gap-1.5 font-sans" style={{ color: isSolarized ? "#073642" : undefined }}>
              <Sliders className="h-3.5 w-3.5 text-sky-400" /> Connection Handshake Profile
            </h3>
            <span className="text-[9px] text-slate-500">Persists automatically</span>
          </div>

          {/* Quick Swap Presets Shelf */}
          <div className="space-y-2">
            <label className="block text-[10px] uppercase text-slate-400 font-sans tracking-wide">
              ⚡ Quick Swap LLM Hub Presets
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {LLM_PRESETS.map((p) => {
                const isSelected = modelConfig.provider === p.provider && modelConfig.model === p.model && (p.provider === "gemini" || modelConfig.endpoint === p.endpoint);

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setModelConfig((prev) => ({
                        ...prev,
                        provider: p.provider,
                        model: p.model,
                        endpoint: p.endpoint,
                        temperature: p.defaultTemp,
                      }));
                      setHandshakeStatus(null);
                    }}
                    className={`p-2.5 rounded-lg text-left select-none transition-all cursor-pointer border flex flex-col justify-between h-[82px] ${
                      isSelected 
                        ? "bg-sky-500/10 border-sky-450 ring-1 ring-sky-500/20" 
                        : "bg-slate-900/50 border-slate-800 hover:bg-slate-900"
                    }`}
                    style={{
                      backgroundColor: isSelected && isSolarized ? "#dbeafe" : isSolarized ? "#f1f5f9" : undefined,
                      borderColor: isSelected && isSolarized ? "#2563eb" : isSolarized ? "#cbd5e1" : undefined,
                    }}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <span className="font-sans font-bold text-[11px] text-slate-100 truncate w-[70px]" style={{ color: isSolarized ? "#073642" : undefined }}>
                          {p.name.replace("Google ", "").replace("Local ", "").replace("OpenAI ", "")}
                        </span>
                        <span className={`text-[8px] font-mono px-1 rounded scale-90 ${
                          p.provider === "gemini" 
                            ? "bg-purple-550/15 text-purple-400 border border-purple-500/30" 
                            : "bg-teal-555/15 text-teal-400 border border-teal-500/30"
                        }`}>
                          {p.badge}
                        </span>
                      </div>
                      <p className="text-[9px] text-slate-400/80 font-sans line-clamp-2 mt-1 leading-3">
                        {p.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 border-t border-slate-900/60 pt-3">
            <div>
              <label className="block text-[10px] uppercase text-slate-400 mb-1">Provider Link</label>
              <select
                value={modelConfig.provider}
                onChange={(e) => setModelConfig({ ...modelConfig, provider: e.target.value as "gemini" | "custom" })}
                className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-200 focus:outline-none text-xs"
                style={{
                  backgroundColor: isSolarized ? "#fdf6e3" : undefined,
                  borderColor: isSolarized ? "#cbd5e1" : undefined,
                  color: isSolarized ? "#586e75" : undefined,
                }}
              >
                <option value="gemini">Google Gemini SDK (Backend Proxied)</option>
                <option value="custom">Custom LLM Endpoint (OpenAI/Ollama/Standard)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase text-slate-400 mb-1">Standard Model Identifier</label>
              <input
                type="text"
                placeholder={modelConfig.provider === "gemini" ? "e.g. gemini-3.5-flash" : "e.g. llama-3"}
                value={modelConfig.model}
                onChange={(e) => setModelConfig({ ...modelConfig, model: e.target.value })}
                className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-200 focus:outline-none text-xs"
                style={{
                  backgroundColor: isSolarized ? "#fdf6e3" : undefined,
                  borderColor: isSolarized ? "#cbd5e1" : undefined,
                  color: isSolarized ? "#586e75" : undefined,
                }}
              />
            </div>

            {modelConfig.provider === "custom" && (
              <>
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-[10px] uppercase text-slate-400 mb-1 flex items-center gap-1"><Globe className="h-3 w-3" /> Custom Endpoint URL</label>
                  <input
                    type="text"
                    placeholder="e.g. http://127.0.0.1:11434/v1 or https://api.openai.com/v1"
                    value={modelConfig.endpoint}
                    onChange={(e) => setModelConfig({ ...modelConfig, endpoint: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-200 focus:outline-none text-xs"
                    style={{
                      backgroundColor: isSolarized ? "#fdf6e3" : undefined,
                      borderColor: isSolarized ? "#cbd5e1" : undefined,
                      color: isSolarized ? "#586e75" : undefined,
                    }}
                  />
                </div>

                <div className="col-span-1 md:col-span-2">
                  <label className="block text-[10px] uppercase text-slate-400 mb-1 flex items-center gap-1">Custom API Token (Optional)</label>
                  <input
                    type="password"
                    placeholder="Access Key / Custom Header Bearer"
                    value={modelConfig.apiKey}
                    onChange={(e) => setModelConfig({ ...modelConfig, apiKey: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-200 focus:outline-none text-xs"
                    style={{
                      backgroundColor: isSolarized ? "#fdf6e3" : undefined,
                      borderColor: isSolarized ? "#cbd5e1" : undefined,
                      color: isSolarized ? "#586e75" : undefined,
                    }}
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-[10px] uppercase text-slate-400 mb-1">Temperature Profile ({modelConfig.temperature})</label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={modelConfig.temperature}
                  onChange={(e) => setModelConfig({ ...modelConfig, temperature: parseFloat(e.target.value) })}
                  className="w-full focus:outline-none cursor-pointer"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase text-slate-400 mb-1">Computer-Use Execution Mode</label>
              <div className="flex items-center gap-2 py-1 select-none">
                <input
                  type="checkbox"
                  id="chk-auto"
                  checked={modelConfig.autoExecute}
                  onChange={(e) => setModelConfig({ ...modelConfig, autoExecute: e.target.checked })}
                  className="rounded bg-slate-900 border-slate-800 text-sky-500 focus:ring-0 focus:outline-none h-4 w-4 cursor-pointer"
                />
                <label htmlFor="chk-auto" className="cursor-pointer text-slate-350">Auto-execute sandboxed actions</label>
              </div>
            </div>

            <div className="col-span-1 md:col-span-2">
              <label className="block text-[10px] uppercase text-slate-400 mb-1">Agent System Instruction Prompt</label>
              <textarea
                rows={3}
                value={modelConfig.systemInstruction}
                onChange={(e) => setModelConfig({ ...modelConfig, systemInstruction: e.target.value })}
                className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-350 focus:outline-none text-xs leading-5"
                style={{
                  backgroundColor: isSolarized ? "#fdf6e3" : undefined,
                  borderColor: isSolarized ? "#cbd5e1" : undefined,
                  color: isSolarized ? "#586e75" : undefined,
                }}
              />
            </div>
          </div>

          {/* Test connection and status verification block */}
          <div className="border-t border-slate-900/60 pt-3 flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <button
              type="button"
              disabled={handshakeStatus?.testing}
              onClick={async () => {
                setHandshakeStatus({ testing: true });
                const res = await testLLMHandshake(modelConfig);
                if (res.success) {
                  setHandshakeStatus({ testing: false, latency: res.latencyMs });
                  if (addNotification) {
                    addNotification("LLM Connect Secured", `Connection handshake succeeded in ${res.latencyMs}ms.`, "success");
                  }
                } else {
                  setHandshakeStatus({ testing: false, error: res.error });
                  if (addNotification) {
                    addNotification("LLM Connection Refused", `Handshake failed: ${res.error}`, "error");
                  }
                }
              }}
              className="w-full sm:w-auto px-4 py-2 bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-white rounded font-sans font-bold flex items-center justify-center gap-1.5 cursor-pointer border-none shadow-md transition-all text-xs"
            >
              {handshakeStatus?.testing ? (
                <>
                  <RefreshCw className="h-3 w-3 animate-spin" /> Verifying Connection Link...
                </>
              ) : (
                <>
                  <Wifi className="h-3.5 w-3.5" /> 🌐 Test Selected LLM Link
                </>
              )}
            </button>

            {handshakeStatus && !handshakeStatus.testing && (
              <div className="text-[11px] font-sans">
                {handshakeStatus.latency !== undefined && (
                  <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Activity className="h-3 w-3 text-emerald-400 animate-pulse" /> Connected! Ping Latency: <strong>{handshakeStatus.latency}ms</strong>
                  </span>
                )}
                {handshakeStatus.error && (
                  <span className="text-rose-450 bg-rose-500/10 border border-rose-500/20 px-2.5 py-1 rounded-full">
                    ⚠️ Connection error: <strong className="font-mono text-[10px]">{handshakeStatus.error.slice(0, 42)}...</strong>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Messages Scroll viewport */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 select-text">
        {messages.map((m) => {
          const isUser = m.sender === "user";
          const isSys = m.sender === "system";

          if (isSys) {
            return (
              <div key={m.id} className="flex justify-center select-none">
                <span className="bg-sky-500/10 font-bold border border-sky-500/20 text-sky-400 text-[10px] px-3 py-1 rounded-full text-center">
                  {m.text}
                </span>
              </div>
            );
          }

          const parsedActions = parseCommandsFromText(m.text);
          const hasActions = parsedActions.length > 0;
          const cleanText = cleanMessageText(m.text);

          return (
            <div key={m.id} className={`flex flex-col gap-1.5 max-w-[85%] ${isUser ? "ml-auto" : "mr-auto"}`}>
              <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
                {/* Avatar */}
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center border shrink-0 shadow-sm select-none ${
                    isUser
                      ? "bg-slate-855 border-slate-700 text-slate-300"
                      : "bg-sky-500/10 border-sky-400/20 text-sky-400 animate-pulse"
                  }`}
                  style={{
                    backgroundColor: isUser && isSolarized ? "#eee8d5" : undefined,
                    borderColor: isSolarized ? "#cbd5e1" : undefined,
                    color: isSolarized ? "#586e75" : undefined,
                  }}
                >
                  {isUser ? <span className="text-xs font-semibold">User</span> : <Bot className="h-4 w-4" />}
                </div>

                {/* Bubble Container */}
                <div className="space-y-1 select-all">
                  <div
                    className={`p-3.5 rounded-2xl text-xs md:text-sm leading-relaxed ${
                      isUser
                        ? "bg-sky-500/10 text-slate-100 border border-sky-500/20 rounded-tr-none"
                        : "bg-slate-950/25 text-slate-200 border border-slate-900 rounded-tl-none"
                    }`}
                    style={{
                      backgroundColor: isUser && isSolarized ? "#268bd2" : isSolarized ? "#eee8d5" : undefined,
                      color: isUser && isSolarized ? "#ffffff" : isSolarized ? "#073642" : undefined,
                      borderColor: isSolarized ? "#cbd5e1" : undefined,
                    }}
                  >
                    {renderMarkdownText(cleanText)}
                  </div>
                  <div className={`text-[9px] text-slate-500 font-mono ${isUser ? "text-right" : "text-left"}`}>
                    {m.timestamp}
                  </div>
                </div>
              </div>

              {/* Secure Sandboxed Agent Action Sequencer */}
              {!isUser && hasActions && (
                <div 
                  className="ml-11 mt-1 p-3 bg-slate-950/60 border border-slate-850 rounded-xl space-y-2.5 shadow-sm font-sans"
                  style={{
                    backgroundColor: isSolarized ? "#eee8d5" : undefined,
                    borderColor: isSolarized ? "#cbd5e1" : undefined,
                    color: isSolarized ? "#334155" : undefined,
                  }}
                >
                  <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                    <span className="text-[10px] font-bold text-sky-400 flex items-center gap-1.5">
                      <Cpu className="h-3.5 w-3.5 text-sky-400" /> Sandboxed Computer Actions
                    </span>
                    {!modelConfig.autoExecute && (
                      <button
                        onClick={() => executeAllActions(m.id, parsedActions)}
                        className="text-[10px] hover:text-white hover:bg-slate-850 rounded px-2 py-0.5 border border-sky-500/20 bg-sky-550/10 text-sky-450 flex items-center gap-1 cursor-pointer font-semibold transition-all"
                      >
                        <Play className="h-2.5 w-2.5" /> Execute Plan Sequence
                      </button>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    {parsedActions.map((action, actionIdx) => {
                      const completedKey = `${m.id}-${actionIdx}`;
                      const isCompleted = executedActions[completedKey];

                      return (
                        <div 
                          key={actionIdx} 
                          className={`flex items-center justify-between p-2 rounded-lg text-[10.5px] border ${
                            isCompleted 
                              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300" 
                              : "bg-slate-900/40 border-slate-850 text-slate-400"
                          }`}
                          style={{
                            backgroundColor: isSolarized ? (isCompleted ? "#d1fae5" : "#f1f5f9") : undefined,
                            borderColor: isSolarized ? (isCompleted ? "#a7f3d0" : "#e2e8f0") : undefined,
                            color: isSolarized ? (isCompleted ? "#065f46" : "#475569") : undefined,
                          }}
                        >
                          <div className="flex items-center gap-2 overflow-hidden mr-1">
                            {action.type === "terminal" && <Terminal className="h-3.5 w-3.5 shrink-0 text-slate-400" />}
                            {action.type === "write_file" && <FilePlus className="h-3.5 w-3.5 shrink-0 text-indigo-400" />}
                            {action.type === "launch_app" && <Play className="h-3.5 w-3.5 shrink-0 text-amber-500" />}
                            {action.type === "notify" && <Bell className="h-3.5 w-3.5 shrink-0 text-teal-400" />}
                            {action.type === "change_theme" && <Palette className="h-3.5 w-3.5 shrink-0 text-pink-400" />}
                            <span className="truncate font-mono">{action.desc}</span>
                          </div>

                          {isCompleted ? (
                            <span className="text-emerald-400 shrink-0 font-bold flex items-center gap-0.5">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Done
                            </span>
                          ) : (
                            <button
                              onClick={() => executeSandboxAction(action, completedKey)}
                              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-semibold cursor-pointer border-none flex items-center transition-all text-[9.5px]"
                              style={{
                                backgroundColor: isSolarized ? "#cbd5e1" : undefined,
                                color: isSolarized ? "#334155" : undefined,
                              }}
                            >
                              Authorize
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-3 max-w-[85%] mr-auto">
            <div className="h-8 w-8 rounded-full bg-sky-500/10 border border-sky-400/20 flex items-center justify-center shrink-0">
              <Bot className="h-4 w-4 text-sky-400 animate-bounce" />
            </div>
            <div className="bg-slate-950/20 border border-slate-850 p-3.5 rounded-2xl rounded-tl-none flex items-center gap-2.5 text-xs">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-sky-400 animate-ping" />
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-sky-400 animate-ping delay-75" />
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-sky-400 animate-ping delay-150" />
              <span className="text-slate-450 ml-1 font-mono">Running sandboxed orchestration...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested sandboxed quick automated guides */}
      <div
        className="px-4 py-2 border-t border-b border-slate-800/80 flex flex-wrap gap-2 shrink-0 select-none bg-slate-950/15"
        style={{ borderColor: isSolarized ? "#cbd5e1" : undefined }}
      >
        <button
          onClick={() => handleQuickAction("guide")}
          className="text-[10px] p-1 px-2.5 rounded-full bg-slate-850 hover:bg-slate-800 hover:text-white transition-all flex items-center gap-1 font-semibold text-sky-400"
        >
          <Code className="h-3 w-3" /> Auto-Patch Sandbox
        </button>
        <button
          onClick={() => handleQuickAction("code")}
          className="text-[10px] p-1 px-2.5 rounded-full bg-slate-850 hover:bg-slate-800 hover:text-white transition-all flex items-center gap-1 font-semibold text-emerald-400"
        >
          <FilePlus className="h-3 w-3" /> Write prime-sieve script
        </button>
        <button
          onClick={() => handleQuickAction("file")}
          className="text-[10px] p-1 px-2.5 rounded-full bg-slate-850 hover:bg-slate-800 hover:text-white transition-all flex items-center gap-1 font-semibold text-pink-400"
        >
          <Play className="h-3 w-3" /> Multi-App Launch
        </button>
      </div>

      {/* Input keyboard capture block */}
      <div
        className="p-3 bg-slate-950/30 border-t border-slate-850 shrink-0"
        style={{
          backgroundColor: isSolarized ? "#eee8d5" : undefined,
          borderColor: isSolarized ? "#cbd5e1" : undefined,
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputMessage);
          }}
          className="flex items-center gap-2 relative bg-slate-900 border border-slate-800 rounded-lg overflow-hidden px-1.5 py-1.5"
          style={{
            backgroundColor: isSolarized ? "#fdf6e3" : undefined,
            borderColor: isSolarized ? "#cbd5e1" : undefined,
          }}
        >
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={isLoading}
            placeholder="Ask agent files write, apps launch, or custom actions..."
            className="flex-1 bg-transparent border-none active:outline-none focus:outline-none focus:ring-0 outline-none p-1 text-xs text-slate-200"
            style={{ color: isSolarized ? "#586e75" : undefined }}
          />

          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="px-3.5 py-1.5 bg-sky-500 hover:bg-sky-600 disabled:opacity-30 disabled:hover:bg-sky-500 text-white rounded-md text-xs font-bold transition-all flex items-center gap-1 border-none focus:outline-none outline-none shrink-0 cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
