import React, { useState, useRef, useEffect } from "react";
import { Bot, Send, Sparkles, CornerDownLeft, HelpCircle, FilePlus, Code } from "lucide-react";
import { ChatMessage, VdeskTheme, FileSystem } from "../types";

interface AssistantAppProps {
  theme: VdeskTheme;
  fileSystem: FileSystem;
  setFileSystem: (fs: FileSystem) => void;
}

export default function AssistantApp({ theme, fileSystem, setFileSystem }: AssistantAppProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "assistant",
      text: "Hello! I am **Xfce-AI**, your persistent Gemini-powered terminal and system assistant.\n\nI run inside your Sandboxed Linux simulation. I can help you answer programming questions, generate code snippets, write files directly to your Thunar directories, and help you get the most out of your customized virtual desktop environment.\n\nTry one of the quick developer actions below or ask me anything directly!",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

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
          systemInstruction: "You are Xfce-AI, an expert system engineer AI chatbot integrated directly inside a virtual Linux vdesk environment. You speak professionally, clearly and elegantly. You render detailed solutions in markdown with appropriate bolding, bullet points and syntax highlighted blocks where necessary.",
        }),
      });

      const data = await response.json();
      if (data.error) {
        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}-err`,
            sender: "assistant",
            text: `⚠️ **Server connection failure:** ${data.error}`,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}-ai`,
            sender: "assistant",
            text: data.text || "(empty response)",
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
      }
    } catch (e: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-err`,
          sender: "assistant",
          text: `⚠️ **Failed to complete remote handshake:** Verify that you've set up GEMINI_API_KEY in your Secrets settings.`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (actionType: "guide" | "code" | "file") => {
    if (actionType === "guide") {
      handleSendMessage("Explain clearly how this virtual vdesk desktop is structured, and how I can custom configure panel paths.");
    } else if (actionType === "code") {
      handleSendMessage("Write a beautiful sample python script which calculates prime numbers using sieve of Eratosthenes.");
    } else if (actionType === "file") {
      // Create automated thunar file direct write as a sample
      const cleanPath = "/home/user/Desktop";
      const currentFolder = fileSystem[cleanPath] || { items: [] };
      const newName = "Gemini_Note.txt";

      if (currentFolder.items.some((i) => i.name === newName)) {
        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}-info`,
            sender: "system",
            text: `File \`${newName}\` already exists at \`${cleanPath}\`. Delete it in Thunar or run rm in Terminal to override.`,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
        return;
      }

      const fileItem = {
        name: newName,
        type: "file" as const,
        content: `Greetings from Gemini AI!\n\nThis note was written directly from the Xfce-AI panel into your local Thunar virtual disk at ${new Date().toLocaleString()}.\n\nDouble click this file to read or edit its contents.`,
        mimeType: "text/plain",
        size: 150,
      };

      setFileSystem({
        ...fileSystem,
        [cleanPath]: { items: [...currentFolder.items, fileItem] },
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-done`,
          sender: "system",
          text: `✨ Successfully wrote \`${newName}\` into Thunar desktop filesystem directory \`/home/user/Desktop/\`! Open Thunar to find it!`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }
  };

  // Crude custom renderer to parse custom markdown (supporting codeblocks, lists, and bold text)
  const renderMarkdownText = (text: string) => {
    const lines = text.split("\n");
    let inCodeBlock = false;
    let codeContent: string[] = [];

    return lines.map((line, lIdx) => {
      if (line.trim().startsWith("```")) {
        if (inCodeBlock) {
          inCodeBlock = false;
          const block = (
            <div key={`code-${lIdx}`} className="bg-slate-950 font-mono text-xs rounded border border-slate-800 p-3 my-2 overflow-x-auto text-emerald-400 selection:bg-emerald-800 select-all">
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

      // Check lists
      let textNode: React.ReactNode = line;
      if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
        textNode = <li className="list-disc ml-4 my-1">{line.trim().slice(2)}</li>;
      } else if (line.match(/^\d+\.\s/)) {
        const match = line.match(/^\d+\.\s(.*)/);
        textNode = <li className="list-decimal ml-4 my-1">{match ? match[1] : line}</li>;
      }

      // Parse bold **text**
      if (typeof textNode === "string") {
        const parts = textNode.split("`");
        textNode = parts.map((part, pIdx) => {
          if (pIdx % 2 === 1) {
            return <code key={pIdx} className="bg-slate-850 px-1 py-0.5 rounded text-sky-400 font-mono text-xs font-bold">{part}</code>;
          }
          // handle bold markers
          const subparts = part.split("**");
          return subparts.map((spart, sIdx) => {
            if (sIdx % 2 === 1) {
              return <strong key={sIdx} className="font-bold text-slate-100">{spart}</strong>;
            }
            return spart;
          });
        });
      }

      return (
        <div key={lIdx} className="my-1.5 leading-6 whitespace-pre-wrap">
          {textNode}
        </div>
      );
    });
  };

  const isSolarized = theme === "solarized-light";

  return (
    <div
      className="flex flex-col h-full bg-[#181d2a] text-slate-300"
      style={{
        backgroundColor: isSolarized ? "#fdf6e3" : undefined,
        color: isSolarized ? "#586e75" : undefined,
      }}
    >
      {/* Scrollable messages context */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m) => {
          const isUser = m.sender === "user";
          const isSys = m.sender === "system";

          if (isSys) {
            return (
              <div key={m.id} className="flex justify-center select-none">
                <span className="bg-sky-500/10 font-bold border border-sky-500/20 text-sky-400 text-[10px] px-3 py-1 rounded-full px-4 text-center">
                  {m.text}
                </span>
              </div>
            );
          }

          return (
            <div key={m.id} className={`flex gap-3 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}>
              {/* Avatar circle */}
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center border shrink-0 shadow-sm ${
                  isUser
                    ? "bg-slate-800 border-slate-700 text-slate-350"
                    : "bg-sky-500/10 border-sky-400/20 text-sky-400"
                }`}
              >
                {isUser ? <span className="font-display font-medium text-xs">Me</span> : <Bot className="h-4 w-4" />}
              </div>

              {/* Message content block */}
              <div className="space-y-1">
                <div
                  className={`p-3.5 rounded-2xl text-xs md:text-sm selection:bg-slate-800 ${
                    isUser
                      ? "bg-sky-500/10 text-slate-100 border border-sky-500/20 rounded-tr-none"
                      : "bg-slate-950/20 text-slate-200 border border-slate-800 rounded-tl-none"
                  }`}
                  style={{
                    backgroundColor: isUser && isSolarized ? "#268bd2" : isSolarized ? "#eee8d5" : undefined,
                    color: isUser && isSolarized ? "#ffffff" : isSolarized ? "#073642" : undefined,
                    borderColor: isSolarized ? "#cbd5e1" : undefined,
                  }}
                >
                  {renderMarkdownText(m.text)}
                </div>
                <div className={`text-[10px] text-gray-500 font-mono ${isUser ? "text-right" : "text-left"}`}>
                  {m.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-3 max-w-[85%] mr-auto">
            <div className="h-8 w-8 rounded-full bg-sky-500/10 border border-sky-400/20 flex items-center justify-center shrink-0">
              <Bot className="h-4 w-4 text-sky-400 animate-bounce" />
            </div>
            <div className="bg-slate-950/20 border border-slate-800 p-3.5 rounded-2xl rounded-tl-none flex items-center gap-2 text-xs">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-sky-400 animate-ping" />
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-sky-400 animate-ping delay-75" />
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-sky-400 animate-ping delay-150" />
              <span className="text-gray-500 ml-1 font-mono">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested helper toggles */}
      <div
        className="px-4 py-2 border-t border-b border-slate-800/80 flex flex-wrap gap-2 shrink-0 select-none bg-slate-950/10"
        style={{ borderColor: isSolarized ? "#eee8d5" : undefined }}
      >
        <button
          onClick={() => handleQuickAction("guide")}
          className="text-[10px] p-1 px-2.5 rounded-full bg-slate-800/60 hover:bg-slate-800 hover:text-white transition-all flex items-center gap-1 font-semibold text-sky-400/90"
        >
          <HelpCircle className="h-3 w-3" /> Explain DE Structure
        </button>
        <button
          onClick={() => handleQuickAction("code")}
          className="text-[10px] p-1 px-2.5 rounded-full bg-slate-800/60 hover:bg-slate-800 hover:text-white transition-all flex items-center gap-1 font-semibold text-emerald-400/90"
        >
          <Code className="h-3 w-3" /> Write Prime Sieve
        </button>
        <button
          onClick={() => handleQuickAction("file")}
          className="text-[10px] p-1 px-2.5 rounded-full bg-slate-800/60 hover:bg-slate-800 hover:text-white transition-all flex items-center gap-1 font-semibold text-amber-400/90"
        >
          <FilePlus className="h-3 w-3" /> Auto-Write Note to Thunar
        </button>
      </div>

      {/* Interactive text capture entry */}
      <div
        className="p-3 bg-slate-950/35 border-t border-slate-850 shrink-0"
        style={{
          backgroundColor: isSolarized ? "#eee8d5" : undefined,
          borderColor: isSolarized ? "#d5cbb6" : undefined,
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputMessage);
          }}
          className="flex items-center gap-2 relative bg-slate-900 border border-slate-800 rounded-lg overflow-hidden px-1 py-1"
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
            placeholder="Ask Xfce-AI code scripts, system structures..."
            className="flex-1 bg-transparent border-none active:outline-none focus:outline-none focus:ring-0 outline-none p-1.5 text-xs text-slate-200"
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
