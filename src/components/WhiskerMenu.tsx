import React, { useState } from "react";
import { Search, Power, Shield, Settings, Terminal, Sparkles, Folder, LogOut } from "lucide-react";
import { DesktopApp, VdeskTheme, AppId } from "../types";

interface WhiskerMenuProps {
  apps: DesktopApp[];
  openApp: (appId: AppId) => void;
  closeMenu: () => void;
  userEmail?: string;
  theme: VdeskTheme;
}

export default function WhiskerMenu({ apps, openApp, closeMenu, userEmail, theme }: WhiskerMenuProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const categories = ["All", "Accessories", "Development", "Multimedia", "System", "Games", "Settings"];

  const filteredApps = apps.filter((app) => {
    const matchesSearch =
      app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.shortDesc.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "All" || app.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const getAppIcon = (iconName: string) => {
    switch (iconName) {
      case "terminal":
        return <Terminal className="h-5 w-5 text-emerald-400" />;
      case "folder":
        return <Folder className="h-5 w-5 text-amber-500 fill-amber-500/10" />;
      case "bot":
        return <Sparkles className="h-5 w-5 text-purple-400" />;
      case "settings":
        return <Settings className="h-5 w-5 text-blue-400 animate-spin" style={{ animationDuration: "12s" }} />;
      default:
        return <Sparkles className="h-5 w-5 text-sky-400" />;
    }
  };

  const handleAppLaunch = (appId: AppId) => {
    openApp(appId);
    closeMenu();
  };

  const isSolarized = theme === "solarized-light";

  return (
    <div
      className="absolute bottom-11 left-2 w-80 md:w-96 bg-slate-900 border border-slate-750/70 shadow-2xl rounded-lg overflow-hidden flex flex-col select-none text-slate-300 font-sans z-50 animate-in fade-in slide-in-from-bottom-2 duration-150"
      style={{
        backgroundColor: isSolarized ? "#fdf6e3" : undefined,
        color: isSolarized ? "#586e75" : undefined,
        borderColor: isSolarized ? "#cbd5e1" : undefined,
      }}
    >
      {/* Search Bar query matching */}
      <div className="p-3 border-b flex items-center relative border-slate-800 bg-slate-950/20">
        <Search className="h-4 w-4 absolute left-6 text-gray-500 select-none pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search applications..."
          className="w-full text-xs bg-slate-950 rounded border-none active:outline-none focus:outline-none py-1.5 pl-9 pr-4 outline-none text-slate-200 focus:ring-1 focus:ring-sky-500/40"
          style={{
            backgroundColor: isSolarized ? "#eee8d5" : undefined,
            color: isSolarized ? "#073642" : undefined,
          }}
          autoFocus
        />
      </div>

      <div className="flex-1 flex min-h-[220px] max-h-[320px]">
        {/* Categories filters on left */}
        <nav
          className="w-28 md:w-32 bg-slate-950/25 border-r border-slate-850 p-2 flex flex-col gap-0.5 text-[11px] overflow-y-auto"
          style={{
            backgroundColor: isSolarized ? "#eee8d5" : undefined,
            borderColor: isSolarized ? "#cbd5e1" : undefined,
          }}
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  setSearchQuery("");
                }}
                className={`w-full text-left p-1.5 pl-2.5 rounded hover:bg-slate-800/10 transition-all font-semibold ${
                  isActive ? "bg-sky-500/15 text-sky-400" : "text-slate-400 hover:text-slate-200"
                }`}
                style={{
                  backgroundColor: isActive && isSolarized ? "#268bd2" : undefined,
                  color: isActive && isSolarized ? "#ffffff" : undefined,
                }}
              >
                {cat}
              </button>
            );
          })}
        </nav>

        {/* Applications match lists results */}
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5 max-h-[320px]">
          {filteredApps.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-xs">
              No matching applications found.
            </div>
          ) : (
            filteredApps.map((app) => (
              <button
                key={app.id}
                onClick={() => handleAppLaunch(app.id)}
                className="w-full text-left p-2 rounded hover:bg-slate-800/20 active:bg-slate-800/30 flex items-center gap-3 transition-all cursor-pointer group text-xs border border-transparent hover:border-slate-800/30"
              >
                <div className="p-1 rounded bg-slate-950/40 shrink-0 group-hover:scale-105 transition-all">
                  {getAppIcon(app.icon)}
                </div>
                <div className="overflow-hidden">
                  <div className="font-semibold text-slate-200" style={{ color: isSolarized ? "#073642" : undefined }}>
                    {app.name}
                  </div>
                  <div className="text-[10px] text-gray-550 truncate mt-0.5" style={{ color: isSolarized ? "#93a1a1" : undefined }}>
                    {app.shortDesc}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* User profile details and shutdown handles */}
      <div
        className="h-10 bg-slate-950/50 p-2.5 px-4 border-t flex items-center justify-between text-[11px] font-mono text-slate-400 border-slate-850 shrink-0 select-none"
        style={{
          backgroundColor: isSolarized ? "#eee8d5" : undefined,
          borderColor: isSolarized ? "#cbd5e1" : undefined,
        }}
      >
        <span className="truncate flex items-center gap-1.5 font-sans font-medium text-slate-350" title={userEmail || "user@vdesk.lan"}>
          <Shield className="h-3.5 w-3.5 text-emerald-500" /> {userEmail ? userEmail.split("@")[0] : "guest"}
        </span>

        <button
          onClick={() => {
            alert("vdesk Session Closed!\nClick anywhere to resume workspace activities.");
            closeMenu();
          }}
          className="hover:text-rose-500 font-semibold p-1 px-2 hover:bg-rose-500/10 rounded flex items-center gap-1 transition-all"
        >
          <LogOut className="h-3.5 w-3.5" /> Logout
        </button>
      </div>
    </div>
  );
}
