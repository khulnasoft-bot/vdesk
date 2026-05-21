import React, { useState, useRef, useEffect } from "react";
import { Terminal, CornerDownLeft, Sparkles, HelpCircle } from "lucide-react";
import { FileSystem, TerminalLine, VdeskTheme, AppId } from "../types";

interface TerminalAppProps {
  currentPath: string;
  setCurrentPath: (path: string) => void;
  fileSystem: FileSystem;
  setFileSystem: (fs: FileSystem) => void;
  openApp: (appId: AppId, params?: any) => void;
  theme: VdeskTheme;
}

export default function TerminalApp({
  currentPath,
  setCurrentPath,
  fileSystem,
  setFileSystem,
  openApp,
  theme,
}: TerminalAppProps) {
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: "init-1",
      text: "vdesk terminal v5.2 (bash-sim x86_64)",
      type: "system",
    },
    {
      id: "init-2",
      text: "Type 'help' to see available commands, or 'ai <your question>' to ask Gemini AI.",
      type: "system",
    },
  ]);
  const [inputVal, setInputVal] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Scroll to bottom whenever lines change
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [lines, isAiLoading]);

  const handleContainerClick = () => {
    inputRef.current?.focus();
  };

  const getCleanLines = (content: string) => content.split("\n");

  const runCommand = async (fullCmd: string) => {
    const trimmed = fullCmd.trim();
    if (!trimmed) {
      return;
    }

    // Add to history
    setHistory((prev) => [trimmed, ...prev]);
    setHistoryIdx(-1);

    // Add prompt line
    const promptId = `${Date.now()}-input`;
    setLines((prev) => [
      ...prev,
      { id: promptId, text: `user@vdesk:${currentPath}$ ${trimmed}`, type: "input" },
    ]);

    const parts = trimmed.split(" ");
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    const out = (text: string, type: TerminalLine["type"] = "output") => {
      setLines((prev) => [...prev, { id: `${Date.now()}-${Math.random()}`, text, type }]);
    };

    switch (cmd) {
      case "clear": {
        setLines([]);
        break;
      }
      case "help": {
        out("Available commands in vdesk bash-sim:", "system");
        out("  help             Display this assistance screen");
        out("  ls               List files and directories in current folder");
        out("  cd <dir>         Change to workspace directory");
        out("  pwd              Print active absolute directory path");
        out("  cat <file>       Display the contents of a text file");
        out("  touch <file>     Create a blank text file in active folder");
        out("  mkdir <dir>      Create a new subdirectory");
        out("  rm <name>        Remove a file or child directory");
        out("  neofetch         Run vintage system spec info banner");
        out("  weather <city>   Look up active virtual micro-climate info");
        out("  ai <prompt>      Ask the built-in server-side Gemini 3.5 AI helper");
        out("  mousepad <file>  Open Mousepad editor for specified file");
        out("  minesweeper      Launch classic 90s minesweeper simulation");
        break;
      }
      case "pwd": {
        out(currentPath);
        break;
      }
      case "ls": {
        const folder = fileSystem[currentPath];
        if (!folder || !folder.items || folder.items.length === 0) {
          out("(directory is empty)");
        } else {
          const names = folder.items.map((item) => {
            const pad = item.type === "directory" ? "/" : "";
            return `${item.name}${pad}`;
          });
          out(names.join("   "));
        }
        break;
      }
      case "cd": {
        const target = args[0];
        if (!target) {
          // cd without args goes to /home/user or /
          setCurrentPath("/home/user");
          break;
        }

        if (target === "..") {
          if (currentPath === "/") {
            break;
          }
          const upParts = currentPath.split("/").filter(Boolean);
          upParts.pop();
          const parent = "/" + upParts.join("/");
          setCurrentPath(parent || "/");
          break;
        }

        // Relative path Cd
        const currentFolder = fileSystem[currentPath];
        const sub = currentFolder?.items.find(
          (i) => i.name.toLowerCase() === target.toLowerCase() && i.type === "directory"
        );

        if (sub) {
          const next = currentPath === "/" ? `/${sub.name}` : `${currentPath}/${sub.name}`;
          setCurrentPath(next);
        } else {
          // Absolute path cd attempts
          if (fileSystem[target]) {
            setCurrentPath(target);
          } else {
            out(`cd: error: directory not found: ${target}`, "error");
          }
        }
        break;
      }
      case "cat": {
        const targetFile = args[0];
        if (!targetFile) {
          out("usage: cat <file_name>", "error");
          break;
        }
        const currentFolder = fileSystem[currentPath];
        const found = currentFolder?.items.find(
          (i) => i.name.toLowerCase() === targetFile.toLowerCase() && i.type === "file"
        );

        if (found) {
          const lines = getCleanLines(found.content || "");
          lines.forEach((l) => out(l));
        } else {
          out(`cat: error: file not found: ${targetFile}`, "error");
        }
        break;
      }
      case "touch": {
        const newFileName = args[0];
        if (!newFileName) {
          out("usage: touch <file_name>", "error");
          break;
        }
        const cleanName = newFileName.endsWith(".txt") || newFileName.endsWith(".md") || newFileName.endsWith(".js")
          ? newFileName
          : `${newFileName}.txt`;

        const currentFolder = fileSystem[currentPath];
        const fileExists = currentFolder?.items.some((i) => i.name === cleanName);

        if (fileExists) {
          out(`touch: notice: ${cleanName} timestamp updated`);
        } else {
          const newItem = { name: cleanName, type: "file" as const, content: "", mimeType: "text/plain", size: 0 };
          const updatedItems = [...(currentFolder?.items || []), newItem];
          setFileSystem({
            ...fileSystem,
            [currentPath]: { items: updatedItems },
          });
          out(`Created blank file: ${cleanName}`);
        }
        break;
      }
      case "mkdir": {
        const newDirName = args[0];
        if (!newDirName) {
          out("usage: mkdir <directory_name>", "error");
          break;
        }

        const currentFolder = fileSystem[currentPath];
        const dirExists = currentFolder?.items.some((i) => i.name === newDirName);

        if (dirExists) {
          out(`mkdir: error: node already exists: ${newDirName}`, "error");
        } else {
          // Add dir item to current folder
          const newItem = { name: newDirName, type: "directory" as const };
          const updatedCurrentItems = [...(currentFolder?.items || []), newItem];

          // Add path index entry
          const newPath = currentPath === "/" ? `/${newDirName}` : `${currentPath}/${newDirName}`;
          setFileSystem({
            ...fileSystem,
            [currentPath]: { items: updatedCurrentItems },
            [newPath]: { items: [] },
          });
          out(`Created directory: ${newDirName}`);
        }
        break;
      }
      case "rm": {
        const fileToRemove = args[0];
        if (!fileToRemove) {
          out("usage: rm <file_or_directory_name>", "error");
          break;
        }

        const currentFolder = fileSystem[currentPath];
        const itemIdx = currentFolder?.items.findIndex(
          (i) => i.name.toLowerCase() === fileToRemove.toLowerCase()
        );

        if (itemIdx !== undefined && itemIdx > -1) {
          const item = currentFolder.items[itemIdx];
          const updatedItems = currentFolder.items.filter((_, idx) => idx !== itemIdx);

          const newFs = { ...fileSystem };
          newFs[currentPath] = { items: updatedItems };

          if (item.type === "directory") {
            const subPath = currentPath === "/" ? `/${item.name}` : `${currentPath}/${item.name}`;
            // Delete all sub keys that start with this directory path
            Object.keys(newFs).forEach((k) => {
              if (k === subPath || k.startsWith(subPath + "/")) {
                delete newFs[k];
              }
            });
          }

          setFileSystem(newFs);
          out(`Removed: ${item.name}`);
        } else {
          out(`rm: error: node not found: ${fileToRemove}`, "error");
        }
        break;
      }
      case "neofetch": {
        out("             .o888888o.     ", "system");
        out("            o88888888888o   |  OS: vdesk Linux x86_64", "system");
        out("           888'      '888   |  Host: Chrome-Browser Virtual DE", "system");
        out("          888         888   |  Kernel: 6.8.0-sandboxed-env", "system");
        out("          888         888   |  Uptime: 2 days, 14 hours", "system");
        out("           888.      .888   |  Shell: bash-sim v5.2.21", "system");
        out("            o88888888888o   |  DE: Beautiful Xfce Lite / vdesk", "system");
        out("             'o888888o'     |  Theme: Lunar Slate High Contrast", "system");
        out("                            |  CPU: Google Antigravity-V1 VM", "system");
        out("                            |  Memory: 4096MB Simulated L1 Cache", "system");
        break;
      }
      case "weather": {
        const city = args.join(" ") || "Silicon Valley";
        const temps = ["68°F / 20°C", "72°F / 22°C", "59°F / 15°C", "81°F / 27°C"];
        const conds = ["Serene Sunshine ☀️", "Faint Cirrus Clouds 🌤️", "Passing Pacific Fog 🌫️", "Optimal Breezy Wind 🍃"];
        const randomChoice = Math.floor(Math.random() * temps.length);
        out(`Weather query for '${city}':`);
        out(`  Conditions: ${conds[randomChoice]}`);
        out(`  Temperature: ${temps[randomChoice]}`);
        out(`  Humidity: ${45 + Math.floor(Math.random() * 30)}%`);
        break;
      }
      case "mousepad": {
        const filename = args[0];
        openApp("mousepad", { filename, directory: currentPath });
        out(`Opening ${filename || "New Document"} in Mousepad...`);
        break;
      }
      case "minesweeper": {
        openApp("minesweeper");
        out("Launching retro Minesweeper...");
        break;
      }
      case "ai": {
        const prompt = args.join(" ");
        if (!prompt) {
          out("usage: ai <your question for Gemini AI>", "error");
          break;
        }

        setIsAiLoading(true);
        try {
          const res = await fetch("/api/gemini", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              prompt,
              systemInstruction: "You are the advanced Linux AI Helper integrated within the vdesk desktop environment. Answer concisely to fit terminal style.",
            }),
          });
          const data = await res.json();
          if (data.error) {
            out(`AI Error: ${data.error}`, "error");
          } else {
            const aiLines = getCleanLines(data.text || "(no text generated)");
            aiLines.forEach((l) => out(l, "system"));
          }
        } catch (e: any) {
          out(`Connection failed: Can't access AI API proxy server.`, "error");
        } finally {
          setIsAiLoading(false);
        }
        break;
      }
      default: {
        out(`bash-sim: command not found: ${cmd}. Type 'help' for assistant menu.`, "error");
        break;
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      runCommand(inputVal);
      setInputVal("");
    } else if (e.key === "ArrowUp") {
      if (historyIdx < history.length - 1) {
        const nextIdx = historyIdx + 1;
        setHistoryIdx(nextIdx);
        setInputVal(history[nextIdx]);
      }
    } else if (e.key === "ArrowDown") {
      if (historyIdx > 0) {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInputVal(history[nextIdx]);
      } else if (historyIdx === 0) {
        setHistoryIdx(-1);
        setInputVal("");
      }
    }
  };

  const getLineStyles = (lineType: TerminalLine["type"]) => {
    switch (lineType) {
      case "input":
        return "text-[#a6acb9] font-medium";
      case "error":
        return "text-[#ef596f] font-bold";
      case "system":
        return "text-[#4dbdcb] font-semibold";
      default:
        return "text-[#e5c07b]";
    }
  };

  return (
    <div
      onClick={handleContainerClick}
      className="flex flex-col h-full bg-[#12141a] text-[#abb2bf] font-mono text-sm leading-6 p-4 rounded-b overflow-hidden select-text relative cursor-text"
      style={{
        backgroundColor: theme === "solarized-light" ? "#fdf6e3" : theme === "nord" ? "#242933" : "#0d1117",
        color: theme === "solarized-light" ? "#586e75" : theme === "nord" ? "#d8dee9" : "#abb2bf",
      }}
    >
      <div ref={containerRef} className="flex-1 overflow-y-auto space-y-1 pb-2">
        {lines.map((line) => (
          <div key={line.id} className="whitespace-pre-wrap">
            {line.type === "input" ? (
              <span className={getLineStyles("input")}>{line.text}</span>
            ) : (
              <span className={getLineStyles(line.type)} style={{
                color: theme === "solarized-light" && line.type === "output" ? "#657b83"
                  : theme === "solarized-light" && line.type === "system" ? "#268bd2"
                  : undefined
              }}>
                {line.text}
              </span>
            )}
          </div>
        ))}

        {isAiLoading && (
          <div className="flex items-center space-x-2 text-[#4dbdcb] animate-pulse">
            <Sparkles className="h-4 w-4 text-purple-400 rotate-12" />
            <span>Consulting remote Gemini core engine...</span>
          </div>
        )}
      </div>

      <div className="flex items-center text-sm border-t border-[#2e3440]/30 pt-2 mt-auto">
        <span className="text-emerald-500 font-semibold mr-2 shrink-0">
          user@vdesk:{currentPath}$
        </span>
        <input
          ref={inputRef}
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent border-none outline-none focus:ring-0 p-0 text-inherit font-mono"
          autoFocus
          placeholder="Type command ('help' to start)..."
        />
        <span className="ml-2 text-xs text-gray-500 flex items-center gap-1 shrink-0">
          <CornerDownLeft className="h-3 w-3" /> ENTER
        </span>
      </div>
    </div>
  );
}
