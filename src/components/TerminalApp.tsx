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

  const runSingleSegment = async (
    cmdLine: string,
    inputLines: string[],
    activePath: string,
    localFs: FileSystem
  ): Promise<{
    stdout: string[];
    stderr: string[];
    newPath: string;
    updatedFs: FileSystem;
    exitCode: number;
  }> => {
    const parts = cmdLine.split(" ").filter(Boolean);
    const cmd = parts[0]?.toLowerCase();
    const args = parts.slice(1);

    const stdout: string[] = [];
    const stderr: string[] = [];
    let newPath = activePath;
    let updatedFs = { ...localFs };
    let exitCode = 0;

    if (!cmd) {
      return { stdout, stderr, newPath, updatedFs, exitCode };
    }

    switch (cmd) {
      case "help": {
        stdout.push("Available commands in vdesk bash-sim:");
        stdout.push("  help             Display this assistance screen");
        stdout.push("  ls               List files and directories in current folder");
        stdout.push("  cd <dir>         Change to workspace directory");
        stdout.push("  pwd              Print active absolute directory path");
        stdout.push("  cat <file>       Display the contents of a text file");
        stdout.push("  touch <file>     Create a blank text file in active folder");
        stdout.push("  mkdir <dir>      Create a new subdirectory");
        stdout.push("  rm <name>        Remove a file or child directory");
        stdout.push("  echo <string>    Print text to the terminal and resolve variables");
        stdout.push("  env              List all environment variables (e.g. XDG Base Dir)");
        stdout.push("  curl <url>       Transfer a URL using fetch API");
        stdout.push("  xfconf-query     Query or configure Xfce components");
        stdout.push("  xfce4-panel      Manage the Xfce panel");
        stdout.push("  neofetch         Run vintage system spec info banner");
        stdout.push("  weather <city>   Look up active virtual micro-climate info");
        stdout.push("  ai <prompt>      Ask the built-in server-side Gemini 3.5 AI helper");
        stdout.push("  mousepad <file>  Open Mousepad editor for specified file");
        stdout.push("  minesweeper      Launch classic 90s minesweeper simulation");
        stdout.push("  node <file.js>   Execute sandboxed JavaScript code");
        stdout.push("  python <file.py> Run python code utilizing Gemini simulation runtime");
        break;
      }
      case "pwd": {
        stdout.push(activePath);
        break;
      }
      case "ls": {
        const folder = localFs[activePath];
        if (!folder || !folder.items || folder.items.length === 0) {
          stdout.push("(directory is empty)");
        } else {
          const names = folder.items.map((item) => {
            const pad = item.type === "directory" ? "/" : "";
            return `${item.name}${pad}`;
          });
          stdout.push(names.join("   "));
        }
        break;
      }
      case "cd": {
        const target = args[0];
        if (!target) {
          newPath = "/home/user";
          break;
        }

        if (target === "..") {
          if (activePath === "/") {
            break;
          }
          const upParts = activePath.split("/").filter(Boolean);
          upParts.pop();
          const parent = "/" + upParts.join("/");
          newPath = parent || "/";
          break;
        }

        const currentFolder = localFs[activePath];
        const sub = currentFolder?.items.find(
          (i) => i.name.toLowerCase() === target.toLowerCase() && i.type === "directory"
        );

        if (sub) {
          newPath = activePath === "/" ? `/${sub.name}` : `${activePath}/${sub.name}`;
        } else {
          if (localFs[target]) {
            newPath = target;
          } else {
            stderr.push(`cd: error: directory not found: ${target}`);
            exitCode = 1;
          }
        }
        break;
      }
      case "cat": {
        const targetFile = args[0];
        if (!targetFile) {
          if (inputLines.length > 0) {
            stdout.push(...inputLines);
          } else {
            stderr.push("usage: cat <file_name>");
            exitCode = 1;
          }
          break;
        }
        const currentFolder = localFs[activePath];
        const found = currentFolder?.items.find(
          (i) => i.name.toLowerCase() === targetFile.toLowerCase() && i.type === "file"
        );

        if (found) {
          const fileLines = found.content ? found.content.split("\n") : [""];
          stdout.push(...fileLines);
        } else {
          stderr.push(`cat: error: file not found: ${targetFile}`);
          exitCode = 1;
        }
        break;
      }
      case "touch": {
        const newFileName = args[0];
        if (!newFileName) {
          stderr.push("usage: touch <file_name>");
          exitCode = 1;
          break;
        }
        const cleanName = newFileName.endsWith(".txt") || newFileName.endsWith(".md") || newFileName.endsWith(".js") || newFileName.endsWith(".py")
          ? newFileName
          : `${newFileName}.txt`;

        const currentFolder = localFs[activePath];
        const fileExists = currentFolder?.items.some((i) => i.name === cleanName);

        if (fileExists) {
          stdout.push(`touch: notice: ${cleanName} timestamp updated`);
        } else {
          const newItem = { name: cleanName, type: "file" as const, content: "", mimeType: "text/plain", size: 0 };
          const updatedItems = [...(currentFolder?.items || []), newItem];
          updatedFs = {
            ...localFs,
            [activePath]: { items: updatedItems },
          };
          stdout.push(`Created blank file: ${cleanName}`);
        }
        break;
      }
      case "mkdir": {
        const newDirName = args[0];
        if (!newDirName) {
          stderr.push("usage: mkdir <directory_name>");
          exitCode = 1;
          break;
        }

        const currentFolder = localFs[activePath];
        const dirExists = currentFolder?.items.some((i) => i.name === newDirName);

        if (dirExists) {
          stderr.push(`mkdir: error: node already exists: ${newDirName}`);
          exitCode = 1;
        } else {
          const newItem = { name: newDirName, type: "directory" as const };
          const updatedCurrentItems = [...(currentFolder?.items || []), newItem];
          const newPathKey = activePath === "/" ? `/${newDirName}` : `${activePath}/${newDirName}`;
          updatedFs = {
            ...localFs,
            [activePath]: { items: updatedCurrentItems },
            [newPathKey]: { items: [] },
          };
          stdout.push(`Created directory: ${newDirName}`);
        }
        break;
      }
      case "rm": {
        const fileToRemove = args[0];
        if (!fileToRemove) {
          stderr.push("usage: rm <file_or_directory_name>");
          exitCode = 1;
          break;
        }

        const currentFolder = localFs[activePath];
        const itemIdx = currentFolder?.items.findIndex(
          (i) => i.name.toLowerCase() === fileToRemove.toLowerCase()
        );

        if (itemIdx !== undefined && itemIdx > -1) {
          const item = currentFolder.items[itemIdx];
          const updatedItems = currentFolder.items.filter((_, idx) => idx !== itemIdx);

          const newFs = { ...localFs };
          newFs[activePath] = { items: updatedItems };

          if (item.type === "directory") {
            const subPath = activePath === "/" ? `/${item.name}` : `${activePath}/${item.name}`;
            Object.keys(newFs).forEach((k) => {
              if (k === subPath || k.startsWith(subPath + "/")) {
                delete newFs[k];
              }
            });
          }
          updatedFs = newFs;
          stdout.push(`Removed: ${item.name}`);
        } else {
          stderr.push(`rm: error: node not found: ${fileToRemove}`);
          exitCode = 1;
        }
        break;
      }
      case "neofetch": {
        stdout.push("             .o888888o.     ");
        stdout.push("            o88888888888o   |  OS: vdesk Linux x86_64");
        stdout.push("           888'      '888   |  Host: Chrome-Browser Virtual DE");
        stdout.push("          888         888   |  Kernel: 6.8.0-sandboxed-env");
        stdout.push("          888         888   |  Uptime: 2 days, 14 hours");
        stdout.push("           888.      .888   |  Shell: bash-sim v5.2.21");
        stdout.push("            o88888888888o   |  DE: Beautiful Xfce Lite / vdesk");
        stdout.push("             'o888888o'     |  Theme: Lunar Slate High Contrast");
        stdout.push("                            |  CPU: Google Antigravity-V1 VM");
        stdout.push("                            |  Memory: 4096MB Simulated L1 Cache");
        break;
      }
      case "weather": {
        const city = args.join(" ") || "Silicon Valley";
        const temps = ["68°F / 20°C", "72°F / 22°C", "59°F / 15°C", "81°F / 27°C"];
        const conds = ["Serene Sunshine ☀️", "Faint Cirrus Clouds 🌤️", "Passing Pacific Fog 🌫️", "Optimal Breezy Wind 🍃"];
        const randomChoice = Math.floor(Math.random() * temps.length);
        stdout.push(`Weather query for '${city}':`);
        stdout.push(`  Conditions: ${conds[randomChoice]}`);
        stdout.push(`  Temperature: ${temps[randomChoice]}`);
        stdout.push(`  Humidity: ${45 + Math.floor(Math.random() * 30)}%`);
        break;
      }
      case "mousepad": {
        const filename = args[0];
        openApp("mousepad", { filename, directory: activePath });
        stdout.push(`Opening ${filename || "New Document"} in Mousepad...`);
        break;
      }
      case "minesweeper": {
        openApp("minesweeper");
        stdout.push("Launching retro Minesweeper...");
        break;
      }
      case "xfconf-query": {
        stdout.push("xfconf-query: executed successfully.");
        if (args.includes("-lv")) {
          stdout.push("/panels/1/position: p=6;x=0;y=0");
          stdout.push("/panels/1/plugin-ids: 1, 2");
        } else if (args.includes("-s")) {
          stdout.push("Property set successfully.");
        } else if (args.includes("-x")) {
          stdout.push("<?xml version=\"1.0\" encoding=\"UTF-8\"?>");
          stdout.push("<channel name=\"xfce4-panel\" version=\"1.0\">");
          stdout.push("  <property name=\"panels\" type=\"array\">");
          stdout.push("    <value type=\"int\" value=\"1\"/>");
          stdout.push("  </property>");
          stdout.push("</channel>");
        } else {
          stdout.push("Usage: xfconf-query [OPTIONS]");
          stdout.push("Options:");
          stdout.push("  -c <channel>      The channel to query/modify");
          stdout.push("  -p <property>     The property to query/modify");
          stdout.push("  -s <value>        Set property value");
          stdout.push("  -lv               List properties verbose");
        }
        break;
      }
      case "xfce4-panel": {
        if (args.includes("--restart") || args.includes("-r")) {
          stdout.push("Restarting xfce4-panel...");
        } else {
          stdout.push("Usage: xfce4-panel [OPTIONS]");
          stdout.push("Options:");
          stdout.push("  --restart         Restart the running panel instance");
        }
        break;
      }
      case "env": {
        stdout.push("XDG_CONFIG_HOME=/home/user/.config");
        stdout.push("XDG_DATA_HOME=/home/user/.local/share");
        stdout.push("XDG_STATE_HOME=/home/user/.local/state");
        stdout.push("XDG_CACHE_HOME=/home/user/.cache");
        stdout.push("HOME=/home/user");
        stdout.push("USER=user");
        stdout.push(`PWD=${activePath}`);
        stdout.push("SHELL=/bin/bash-sim");
        break;
      }
      case "echo": {
        let output = args.join(" ");
        output = output.replace(/\$XDG_CONFIG_HOME/g, "/home/user/.config")
                       .replace(/\$XDG_DATA_HOME/g, "/home/user/.local/share")
                       .replace(/\$XDG_STATE_HOME/g, "/home/user/.local/state")
                       .replace(/\$XDG_CACHE_HOME/g, "/home/user/.cache")
                       .replace(/\$HOME/g, "/home/user")
                       .replace(/\$USER/g, "user")
                       .replace(/\$PWD/g, activePath);
        
        if (output.startsWith('"') && output.endsWith('"') && output.length >= 2) {
            output = output.slice(1, -1);
        } else if (output.startsWith("'") && output.endsWith("'") && output.length >= 2) {
            output = output.slice(1, -1);
        }
                       
        stdout.push(output);
        break;
      }
      case "curl": {
        const urlRaw = args[0];
        if (!urlRaw) {
          stdout.push("curl: try 'curl --help' or 'curl <url>'");
          break;
        }

        const url = urlRaw.startsWith("http") ? urlRaw : `https://${urlRaw}`;
        stdout.push(`* Trying to connect to ${url}...`);
        try {
          const res = await fetch(url);
          const contentType = res.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const data = await res.json();
            const stringified = JSON.stringify(data, null, 2);
            stdout.push(...stringified.split("\n"));
          } else {
            const text = await res.text();
            const fileLines = text.split("\n");
            stdout.push(...fileLines.slice(0, 30));
            if (fileLines.length > 30) {
              stdout.push(`[...]`);
              stdout.push(`[output truncated to 30 lines. downloaded ${text.length} bytes]`);
            }
          }
        } catch (e: any) {
          stderr.push(`curl: (6) Could not resolve host: ${url}`);
          stderr.push(`(Note: This might be constrained by CORS or network rules in standard browser)`);
          exitCode = 1;
        }
        break;
      }
      case "ai": {
        let prompt = args.join(" ");
        if (!prompt && inputLines.length === 0) {
          stderr.push("usage: ai <your question for Gemini AI>");
          exitCode = 1;
          break;
        }

        if (inputLines.length > 0) {
          prompt = (prompt ? prompt + "\n\n" : "") + "Input context:\n" + inputLines.join("\n");
        }

        setIsAiLoading(true);
        try {
          let activeModelConfig = undefined;
          try {
            const raw = localStorage.getItem("vdesk_llm_config");
            if (raw) {
              const parsed = JSON.parse(raw);
              activeModelConfig = {
                provider: parsed.provider,
                endpoint: parsed.provider === "custom" ? parsed.endpoint : undefined,
                apiKey: parsed.provider === "custom" ? parsed.apiKey : undefined,
                model: parsed.model,
                temperature: parsed.temperature ?? 0.7,
              };
            }
          } catch (err) {
            console.warn("Could not read local LLM config", err);
          }

          const res = await fetch("/api/gemini", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              prompt,
              systemInstruction: "You are the advanced Linux AI Helper integrated within the vdesk desktop environment. Answer concisely to fit terminal style.",
              modelConfig: activeModelConfig,
            }),
          });
          const data = await res.json();
          if (data.error) {
            stderr.push(`AI Error: ${data.error}`);
            exitCode = 1;
          } else {
            const aiLines = (data.text || "(no text generated)").split("\n");
            stdout.push(...aiLines);
          }
        } catch (e: any) {
          stderr.push(`Connection failed: Can't access AI API proxy server.`);
          exitCode = 1;
        } finally {
          setIsAiLoading(false);
        }
        break;
      }
      case "node":
      case "js": {
        const scriptName = args[0];
        if (!scriptName) {
          stderr.push("usage: node <script_name.js>");
          exitCode = 1;
          break;
        }
        const currentFolder = localFs[activePath];
        const found = currentFolder?.items.find(
          (i) => i.name.toLowerCase() === scriptName.toLowerCase() && i.type === "file"
        );

        if (!found) {
          stderr.push(`node: error: file not found: ${scriptName}`);
          exitCode = 1;
          break;
        }

        stdout.push(`* Running Node JS runner for ${scriptName}...`);
        
        const logs: string[] = [];
        const customConsole = {
          log: (...logArgs: any[]) => {
            logs.push(logArgs.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" "));
          },
          error: (...logArgs: any[]) => {
            logs.push("[ERROR] " + logArgs.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" "));
          }
        };

        try {
          const runner = new Function("console", found.content || "");
          runner(customConsole);
          stdout.push(...logs);
        } catch (e: any) {
          stderr.push(`Runtime Error: ${e.message}`);
          exitCode = 1;
        }
        break;
      }
      case "python": {
        const scriptName = args[0];
        if (!scriptName) {
          stderr.push("usage: python <script_name.py>");
          exitCode = 1;
          break;
        }
        const currentFolder = localFs[activePath];
        const found = currentFolder?.items.find(
          (i) => i.name.toLowerCase() === scriptName.toLowerCase() && i.type === "file"
        );

        if (!found) {
          stderr.push(`python: error: file not found: ${scriptName}`);
          exitCode = 1;
          break;
        }

        stdout.push(`* Running python runner for ${scriptName}...`);
        setIsAiLoading(true);
        try {
          let activeModelConfig = undefined;
          try {
            const raw = localStorage.getItem("vdesk_llm_config");
            if (raw) {
              const parsed = JSON.parse(raw);
              activeModelConfig = {
                provider: parsed.provider,
                endpoint: parsed.provider === "custom" ? parsed.endpoint : undefined,
                apiKey: parsed.provider === "custom" ? parsed.apiKey : undefined,
                model: parsed.model,
                temperature: parsed.temperature ?? 0.7,
              };
            }
          } catch (err) {
            console.warn("Could not read local LLM config", err);
          }

          const res = await fetch("/api/gemini", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              prompt: `Below is a Python script written by a user in the vdesk desktop environment. Please act as a Python interpreter. Execute the script and return only its standard output (stdout) and standard error (stderr). Do not add any conversational text, markdown formatting blocks (like \`\`\`), or prefix explanations. Just return the execution logs.
              
Script Content:
${found.content || ""}`,
              systemInstruction: "You are a Python execution environment. Execute the code provided and return only the output logs of the script, nothing else.",
              modelConfig: activeModelConfig,
            }),
          });
          const data = await res.json();
          if (data.error) {
            stderr.push(`Python Interpreter Error: ${data.error}`);
            exitCode = 1;
          } else {
            const interpreterLines = (data.text || "").trim().split("\n");
            stdout.push(...interpreterLines);
          }
        } catch (e: any) {
          stderr.push(`python: error: connection to runtime proxy failed.`);
          exitCode = 1;
        } finally {
          setIsAiLoading(false);
        }
        break;
      }
      default: {
        stderr.push(`bash-sim: command not found: ${cmd}. Type 'help' for assistant menu.`);
        exitCode = 127;
        break;
      }
    }

    return { stdout, stderr, newPath, updatedFs, exitCode };
  };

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

    // Parse redirection operators (>> and >)
    let isAppend = false;
    let redirectFile = "";
    let commandLine = trimmed;
    
    const appendMatch = commandLine.match(/(.*)>>\s*([^\s|]+)\s*$/);
    if (appendMatch) {
      commandLine = appendMatch[1].trim();
      redirectFile = appendMatch[2].trim();
      isAppend = true;
    } else {
      const overwriteMatch = commandLine.match(/(.*)>\s*([^\s|]+)\s*$/);
      if (overwriteMatch) {
        commandLine = overwriteMatch[1].trim();
        redirectFile = overwriteMatch[2].trim();
        isAppend = false;
      }
    }

    const segments = commandLine.split("|").map(s => s.trim()).filter(Boolean);
    
    if (segments[0]?.toLowerCase() === "clear") {
      setLines([]);
      return;
    }

    let inputLines: string[] = [];
    let currentFs = { ...fileSystem };
    let tempPath = currentPath;
    let failed = false;
    let finalStdout: string[] = [];
    let finalStderr: string[] = [];

    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      const res = await runSingleSegment(segment, inputLines, tempPath, currentFs);
      
      finalStdout = res.stdout;
      finalStderr = [...finalStderr, ...res.stderr];
      
      // Feed stdout to the next segment
      inputLines = res.stdout;
      tempPath = res.newPath;
      currentFs = res.updatedFs;

      if (res.exitCode !== 0) {
        failed = true;
        break;
      }
    }

    const out = (text: string, type: TerminalLine["type"] = "output") => {
      setLines((prev) => [...prev, { id: `${Date.now()}-${Math.random()}`, text, type }]);
    };

    finalStderr.forEach((l) => out(l, "error"));

    if (redirectFile && !failed) {
      const cleanName = redirectFile.endsWith(".txt") || redirectFile.endsWith(".md") || redirectFile.endsWith(".js") || redirectFile.endsWith(".py")
        ? redirectFile
        : `${redirectFile}.txt`;

      const currentFolder = currentFs[tempPath] || { items: [] };
      const fileIndex = currentFolder.items.findIndex(
        (i) => i.name.toLowerCase() === cleanName.toLowerCase() && i.type === "file"
      );

      let updatedList = [...currentFolder.items];
      let newContent = finalStdout.join("\n");

      if (isAppend && fileIndex > -1) {
        const existingFile = currentFolder.items[fileIndex];
        newContent = (existingFile.content || "") + (existingFile.content ? "\n" : "") + newContent;
      }

      const newFileNode = {
        name: cleanName,
        type: "file" as const,
        content: newContent,
        mimeType: "text/plain",
        size: newContent.length,
      };

      if (fileIndex > -1) {
        updatedList[fileIndex] = newFileNode;
      } else {
        updatedList.push(newFileNode);
      }

      const finalFs = {
        ...currentFs,
        [tempPath]: { items: updatedList },
      };

      setFileSystem(finalFs);
      out(`[Redirected output to ${cleanName} (${isAppend ? "append" : "write"})]`, "system");
    } else {
      finalStdout.forEach((l) => out(l));
      setCurrentPath(tempPath);
      setFileSystem(currentFs);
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
