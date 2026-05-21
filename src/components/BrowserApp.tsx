import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Home,
  Search,
  Globe,
  ExternalLink,
  BookMarked,
} from "lucide-react";
import { VdeskTheme } from "../types";

interface BrowserAppProps {
  theme: VdeskTheme;
}

export default function BrowserApp({ theme }: BrowserAppProps) {
  const [url, setUrl] = useState("https://wikipedia.org/wiki/Xfce");
  const [inputUrl, setInputUrl] = useState("https://wikipedia.org/wiki/Xfce");
  const [history, setHistory] = useState<string[]>(["https://wikipedia.org/wiki/Xfce"]);
  const [historyIdx, setHistoryIdx] = useState(0);

  const navigateTo = (newUrl: string) => {
    const nextHistory = history.slice(0, historyIdx + 1);
    nextHistory.push(newUrl);
    setHistory(nextHistory);
    setHistoryIdx(nextHistory.length - 1);
    setUrl(newUrl);
    setInputUrl(newUrl);
  };

  const handleGoBack = () => {
    if (historyIdx > 0) {
      const idx = historyIdx - 1;
      setHistoryIdx(idx);
      setUrl(history[idx]);
      setInputUrl(history[idx]);
    }
  };

  const handleGoForward = () => {
    if (historyIdx < history.length - 1) {
      const idx = historyIdx + 1;
      setHistoryIdx(idx);
      setUrl(history[idx]);
      setInputUrl(history[idx]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let target = inputUrl.trim();
    if (!target) {
      return;
    }
    if (!target.startsWith("http://") && !target.startsWith("https://")) {
      target = "https://" + target;
    }
    navigateTo(target);
  };

  const presetWebsites = [
    { name: "Xfce Linux", url: "https://wikipedia.org/wiki/Xfce", desc: "Xfce Desktop Wiki Page" },
    { name: "Hacker News", url: "https://news.ycombinator.com", desc: "Tech startups and coding trends" },
    { name: "Tailwind CSS", url: "https://tailwindcss.com", desc: "Rapid utility-first CSS styling API" },
    { name: "React Framework", url: "https://react.dev", desc: "Component-driven interface builder" },
    { name: "AI Studio", url: "https://ai.studio/build", desc: "Google AI developer dashboard" },
  ];

  // Check if current URL matches a custom pre-rendered content card to bypass iframe blocks
  const getSimulatedPage = (currentUrl: string) => {
    const normalized = currentUrl.toLowerCase();

    if (normalized.includes("wikipedia.org/wiki/xfce")) {
      return (
        <div className="p-8 max-w-3xl mx-auto space-y-6 text-slate-800 dark:text-slate-200">
          <div className="border-b border-gray-200 dark:border-slate-800 pb-4">
            <h1 className="text-3xl font-display font-semibold tracking-tight">Xfce</h1>
            <p className="text-sm text-gray-500 mt-1">From Wikipedia, the free browser encyclopedia</p>
          </div>
          <p className="text-sm leading-7">
            <strong>Xfce</strong> (pronounced as four individual letters) is a free and open-source desktop environment for Unix-like operating systems, such as Linux, FreeBSD and NetBSD. It aims to be fast and lightweight, while still being visually appealing and easy to use.
          </p>
          <div className="bg-sky-50 dark:bg-slate-900 border-l-4 border-sky-500 p-4 rounded text-xs leading-6 text-sky-850 dark:text-sky-305">
            <strong>vdesk Note:</strong> This sandbox DE is modeled directly after the elegant panels and Whisker app selectors of standard Linux Xfce 4.18! Open folders, save script text files, and custom design panels.
          </div>
          <h2 className="text-lg font-display font-bold mt-4">Design Philosophy & Goals</h2>
          <p className="text-sm leading-7">
            Xfce is based on the GTK toolkit. It provides the standard desktop components such as window manager (xfwm4), panels (xfce4-panel), desktop drawer (xfdesktop), session manager, application finder, and a local file explorer (Thunar).
          </p>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="p-4 border dark:border-slate-800 rounded bg-slate-50 dark:bg-slate-950/40">
              <h3 className="font-semibold text-xs text-sky-500 uppercase">Modular Architecture</h3>
              <p className="text-xs text-gray-500 mt-1">Each component is built in distinct processes, making it highly customizable.</p>
            </div>
            <div className="p-4 border dark:border-slate-800 rounded bg-slate-50 dark:bg-slate-950/40">
              <h3 className="font-semibold text-xs text-emerald-500 uppercase">Lightweight Footprint</h3>
              <p className="text-xs text-gray-500 mt-1">Thrives on minimal memory workloads without dropping responsive layout frames.</p>
            </div>
          </div>
        </div>
      );
    }

    if (normalized.includes("news.ycombinator.com")) {
      return (
        <div className="p-6 bg-amber-50/15 text-slate-800 dark:text-slate-200 min-h-full">
          <div className="bg-orange-500 text-white p-3 flex items-center justify-between rounded shadow-sm">
            <div className="flex items-center gap-2">
              <span className="font-bold border border-white px-1.5 py-0.5 text-sm bg-transparent">Y</span>
              <span className="font-semibold tracking-wider text-xs">Hacker News Simulation</span>
            </div>
            <span className="text-[10px] bg-orange-700 px-2 py-0.5 rounded">vdesk Mirror</span>
          </div>

          <div className="mt-4 space-y-4">
            {[
              { title: "vdesk: An elegant browser-based Linux sandbox in React 19", points: 156, author: "antigravity_dev", time: "2 hours ago", comments: 42 },
              { title: "Why Xfce remains a lightweight champion over two decades", points: 289, author: "linux_nerd", time: "4 hours ago", comments: 97 },
              { title: "Google's @google/genai SDK: Clean, server-oriented AI calls", points: 95, author: "gemini_fanatic", time: "5 hours ago", comments: 13 },
              { title: "Minesweeper algorithms implemented in responsive grid state", points: 41, author: "mines_king", time: "8 hours ago", comments: 19 },
              { title: "Fascinating history of Thunar visual file managers (2006)", points: 72, author: "history_buff", time: "1 day ago", comments: 34 },
            ].map((story, i) => (
              <div key={i} className="flex items-start gap-2 border-b dark:border-slate-800/60 pb-3">
                <span className="text-xs text-slate-400 font-mono w-4 grow-0 text-right">{i+1}.</span>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold hover:underline cursor-pointer text-slate-900 dark:text-slate-100">{story.title}</h3>
                  <div className="text-[10px] text-gray-500 mt-1 flex items-center gap-2">
                    <span>{story.points} points by {story.author}</span>
                    <span>•</span>
                    <span>{story.time}</span>
                    <span>•</span>
                    <span className="hover:underline cursor-pointer">{story.comments} comments</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (normalized.includes("tailwindcss.com")) {
      return (
        <div className="p-8 max-w-3xl mx-auto space-y-6 text-slate-800 dark:text-slate-200">
          <div className="text-center space-y-3 py-6 border-b dark:border-slate-800">
            <div className="inline-block p-2 bg-sky-500/10 rounded-full">
              <Globe className="h-10 w-10 text-sky-400 animate-spin" style={{ animationDuration: "12s" }} />
            </div>
            <h1 className="text-3xl font-display font-semibold tracking-tight">Tailwind CSS</h1>
            <p className="text-sm text-sky-500 font-medium">A utility-first CSS framework for rapid UI packaging</p>
          </div>
          <p className="text-sm leading-7">
            Build modern websites without ever leaving your HTML. Tailwind CSS works by scanning all of your template files for class names, generating the corresponding CSS, and writing it directly to a static bundle.
          </p>
          <div className="bg-slate-950 text-emerald-400 font-mono text-xs rounded p-4 border border-slate-800 relative group overflow-x-auto selection:bg-emerald-800 select-all">
            <pre className="whitespace-pre">
{`/* Import Tailwind directly inside src/index.css */
@import "tailwindcss";

@theme {
  --font-sans: "Inter", sans-serif;
  --font-mono: "JetBrains Mono", monospace;
}`}
            </pre>
          </div>
          <h2 className="text-lg font-display font-bold mt-4">Why use Tailwind in vdesk?</h2>
          <p className="text-sm leading-7 text-gray-500">
            Tailwind provides ultra-light footprinting and responsive grid layers, enabling drag handles and theme layouts to lock to desktop grids dynamically.
          </p>
        </div>
      );
    }

    // Default Fallback inside Simulated Browser Interface
    return (
      <div className="p-8 max-w-xl mx-auto text-center space-y-5 h-full flex flex-col justify-center items-center">
        <div className="h-14 w-14 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full flex items-center justify-center mb-2">
          <Globe className="h-8 w-8" />
        </div>
        <h2 className="text-lg font-display font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Simulated Web View: {url}
        </h2>
        <p className="text-xs text-gray-500 leading-5">
          Modern web servers enforce strict cross-origin security boundaries (via X-Frame-Options headers) that block pages from being embedded directly inside another application's iframe.
        </p>

        <div className="flex gap-3 justify-center pt-2">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded text-xs font-semibold shadow transition-all"
          >
            Open Original Link in New Tab <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="bg-slate-950/20 dark:bg-slate-900/60 p-4 border border-slate-800 rounded-lg text-left w-full space-y-3 mt-6">
          <div className="text-xs font-medium text-slate-400 flex items-center gap-1">
            <BookMarked className="h-4 w-4 text-emerald-400" /> Preloaded Safe Portals
          </div>
          <div className="grid grid-cols-2 gap-2">
            {presetWebsites.map((site) => (
              <button
                key={site.url}
                onClick={() => navigateTo(site.url)}
                className="text-left p-2 rounded hover:bg-slate-800/10 dark:hover:bg-slate-800/40 text-[11px] border border-transparent hover:border-slate-700/20 truncate"
              >
                <div className="font-semibold text-sky-500">{site.name}</div>
                <div className="text-gray-500 truncate">{site.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const isSolarized = theme === "solarized-light";

  return (
    <div
      className="flex flex-col h-full bg-slate-900 select-none text-slate-300 overflow-hidden"
      style={{
        backgroundColor: isSolarized ? "#fdf6e3" : undefined,
        color: isSolarized ? "#586e75" : undefined,
      }}
    >
      {/* Search Header Address Panel */}
      <div
        className="flex items-center gap-3 px-4 py-2 border-b bg-slate-950/40 shrink-0 border-slate-700/50"
        style={{
          backgroundColor: isSolarized ? "#eee8d5" : undefined,
          borderColor: isSolarized ? "#d5cbb6" : undefined,
        }}
      >
        <div className="flex items-center gap-1 shrink-0 bg-slate-900/35 p-0.5 rounded">
          <button
            onClick={handleGoBack}
            disabled={historyIdx === 0}
            className="p-1.5 hover:bg-slate-700/30 rounded disabled:opacity-35"
            title="Go Back"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={handleGoForward}
            disabled={historyIdx === history.length - 1}
            className="p-1.5 hover:bg-slate-700/30 rounded disabled:opacity-35"
            title="Go Forward"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => navigateTo(url)}
            className="p-1.5 hover:bg-slate-700/30 rounded"
            title="Refresh"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => navigateTo("https://wikipedia.org/wiki/Xfce")}
            className="p-1.5 hover:bg-slate-700/30 rounded"
            title="Home Page"
          >
            <Home className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Address Entry Form */}
        <form onSubmit={handleSubmit} className="flex-1 flex items-center relative">
          <Globe className="h-4 w-4 absolute left-3 text-slate-500" />
          <input
            type="text"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            placeholder="Type website URL or search address..."
            className="w-full text-xs bg-slate-900/80 rounded border-none active:outline-none focus:outline-none py-1.5 pl-9 pr-8 outline-none text-slate-200"
            style={{
              backgroundColor: isSolarized ? "#fdf6e3" : undefined,
              color: isSolarized ? "#586e75" : undefined,
            }}
          />
          <button type="submit" className="absolute right-2 px-1 hover:bg-slate-800/45 rounded">
            <Search className="h-3.5 w-3.5 text-gray-500 hover:text-white" />
          </button>
        </form>
      </div>

      {/* Main Sandbox Frame Rendering */}
      <div
        className="flex-1 bg-slate-950 overflow-y-auto selection:bg-slate-800"
        style={{
          backgroundColor: isSolarized ? "#fdf6e3" : "#0d1117",
        }}
      >
        {getSimulatedPage(url)}
      </div>
    </div>
  );
}
