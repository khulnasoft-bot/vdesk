import React from "react";
import { Sliders, SlidersHorizontal, LayoutGrid, Monitor, Volume2, Sparkles } from "lucide-react";
import { DesktopSettings, VdeskTheme } from "../types";
import { DESKTOP_WALLPAPERS } from "../fsData";

interface SettingsAppProps {
  settings: DesktopSettings;
  setSettings: React.Dispatch<React.SetStateAction<DesktopSettings>>;
}

export default function SettingsApp({ settings, setSettings }: SettingsAppProps) {
  const handleWallpaperSelect = (wallpaperVal: string) => {
    setSettings((prev) => ({ ...prev, wallpaper: wallpaperVal }));
  };

  const handleThemeChange = (themeName: VdeskTheme) => {
    setSettings((prev) => ({ ...prev, theme: themeName }));
  };

  const handlePanelPositionChange = (pos: "top" | "bottom") => {
    setSettings((prev) => ({ ...prev, panelPosition: pos }));
  };

  const handleSliderChange = (key: "panelOpacity" | "volume" | "brightness", val: number) => {
    setSettings((prev) => ({ ...prev, [key]: val }));
  };

  const themesList: { key: VdeskTheme; name: string; desc: string; style: string }[] = [
    { key: "xfce-dark", name: "Anthracite Dark (Default)", desc: "Xfce modern slate vibe", style: "bg-slate-900 border-slate-700 text-slate-100" },
    { key: "solarized-light", name: "Solarized Dust (Light)", desc: "Warm papers and high-contrast ink", style: "bg-[#fdf6e3] border-[#d5cbb6] text-[#586e75]" },
    { key: "nord", name: "Nord Arctic Arctic", desc: "Arctical frost and freezing ocean vibes", style: "bg-[#2e3440] border-[#4c566a] text-[#d8dee9]" },
    { key: "classic-teal", name: "Redmond Nostalgia", desc: "95 retro teal bevel flat buttons", style: "bg-teal-700 text-[#000000] border-gray-400" },
    { key: "neon-cyber", name: "Neon Cyberpunk (Scanner)", desc: "Hot purple lines with CRT simulation", style: "bg-black text-[#f43f5e] border-[#f43f5e]/50" },
  ];

  const valueFromWallpaper = (value: string) => {
    const found = DESKTOP_WALLPAPERS.find((w) => w.value === value);
    return found ? found.name : "Custom Backdrop";
  };

  const isSolarized = settings.theme === "solarized-light";

  return (
    <div
      className="flex flex-col md:flex-row h-full bg-slate-900 overflow-hidden text-slate-300"
      style={{
        backgroundColor: isSolarized ? "#fdf6e3" : undefined,
        color: isSolarized ? "#586e75" : undefined,
      }}
    >
      {/* Category Selection Sidebar */}
      <div
        className="w-full md:w-48 bg-slate-950/40 border-b md:border-b-0 md:border-r p-3 space-y-1 shrink-0 border-slate-800/80 text-xs text-slate-400"
        style={{
          backgroundColor: isSolarized ? "#eee8d5" : undefined,
          borderColor: isSolarized ? "#d5cbb6" : undefined,
        }}
      >
        <div className="font-display font-medium uppercase text-[10px] tracking-wider pl-2 py-1 select-none">
          Category
        </div>
        <button className="w-full text-left p-2 rounded bg-sky-500/10 text-sky-400 font-semibold border border-sky-500/15 flex items-center gap-2">
          <Monitor className="h-4 w-4" /> Desktop Style
        </button>
      </div>

      {/* Primary configuration container panel */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6 text-xs md:text-sm">
        {/* Theme Settings block */}
        <section className="space-y-3">
          <h2 className="text-sm font-display font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 select-none">
            <Sparkles className="h-4 w-4 text-sky-500" /> Desktop Display Themes
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {themesList.map((t) => (
              <button
                key={t.key}
                onClick={() => handleThemeChange(t.key)}
                className={`p-3 border rounded-lg text-left select-none transition-all ${t.style} ${
                  settings.theme === t.key ? "ring-2 ring-sky-500 ring-offset-2 ring-offset-slate-900" : "opacity-75 hover:opacity-100"
                }`}
              >
                <div className="font-semibold text-xs">{t.name}</div>
                <div className="text-[10px] opacity-60 mt-1">{t.desc}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Wallpaper backdrops Selection block */}
        <section className="space-y-3">
          <h2 className="text-sm font-display font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 select-none">
            <LayoutGrid className="h-4 w-4 text-amber-500" /> Choose Wallpaper Backdrop
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {DESKTOP_WALLPAPERS.map((wp) => (
              <button
                key={wp.id}
                onClick={() => handleWallpaperSelect(wp.value)}
                className={`h-16 rounded-md p-2 flex flex-col justify-end text-left select-none border transition-all ${
                  settings.wallpaper === wp.value ? "border-sky-500 shadow-md ring-1 ring-sky-500" : "border-slate-800 hover:border-slate-700"
                }`}
                style={{ background: wp.value }}
              >
                <span className="text-[10px] font-bold text-white bg-black/60 px-1 py-0.5 rounded backdrop-blur-[1px] shadow">
                  {wp.name}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Taskbar Panel Configuration layout */}
        <section className="space-y-3">
          <h2 className="text-sm font-display font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 select-none">
            <SlidersHorizontal className="h-4 w-4 text-emerald-500" /> Panel Preferences
          </h2>
          <div className="p-4 border border-slate-800/80 rounded-lg space-y-4 bg-slate-950/20">
            {/* Position */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-xs text-slate-200" style={{ color: isSolarized ? "#073642" : undefined }}>
                  Panel Navigation Position
                </div>
                <div className="text-[10px] text-gray-500 mt-1">Dock the panel line at the Top or Bottom edge</div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handlePanelPositionChange("top")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded ${
                    settings.panelPosition === "top" ? "bg-sky-500 text-white" : "bg-slate-800 text-slate-400"
                  }`}
                >
                  Top Panel
                </button>
                <button
                  onClick={() => handlePanelPositionChange("bottom")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded ${
                    settings.panelPosition === "bottom" ? "bg-sky-500 text-white" : "bg-slate-800 text-slate-400"
                  }`}
                >
                  Bottom Panel
                </button>
              </div>
            </div>

            {/* Opacity slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-200" style={{ color: isSolarized ? "#073642" : undefined }}>
                  Panel Opacity Index
                </span>
                <span className="font-bold text-sky-400">
                  {Math.round(settings.panelOpacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="30"
                max="100"
                value={settings.panelOpacity * 100}
                onChange={(e) => handleSliderChange("panelOpacity", Number(e.target.value) / 100)}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>
          </div>
        </section>

        {/* Sliders simulated hardware Mixer controls */}
        <section className="space-y-3">
          <h2 className="text-sm font-display font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 select-none">
            <Volume2 className="h-4 w-4 text-indigo-500" /> Simulated Physical Mixers
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Volume */}
            <div className="p-4 border border-slate-800/80 rounded-lg space-y-2 bg-slate-950/20">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-200" style={{ color: isSolarized ? "#073642" : undefined }}>Sound Volume</span>
                <span className="font-bold text-indigo-400">{settings.volume}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.volume}
                onChange={(e) => handleSliderChange("volume", Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>

            {/* Brightness */}
            <div className="p-4 border border-slate-800/80 rounded-lg space-y-2 bg-slate-950/20">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-200" style={{ color: isSolarized ? "#073642" : undefined }}>Monitor Brightness</span>
                <span className="font-bold text-yellow-500">{settings.brightness}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={settings.brightness}
                onChange={(e) => handleSliderChange("brightness", Number(e.target.value))}
                className="w-full accent-yellow-500 cursor-pointer"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
