import React, { useState, useRef, useEffect } from "react";
import {
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX,
  Shuffle, Repeat, ListMusic, Music, Upload, X
} from "lucide-react";
import { VdeskTheme } from "../types";

interface Track {
  id: string;
  name: string;
  artist: string;
  duration: number; // seconds
  src?: string; // object URL if user uploaded
}

const DEMO_TRACKS: Track[] = [
  { id: "d1", name: "Neon Dreams", artist: "Synthwave Station", duration: 214 },
  { id: "d2", name: "Digital Horizon", artist: "Cyber Echoes", duration: 187 },
  { id: "d3", name: "Midnight Protocol", artist: "Dark Circuit", duration: 245 },
  { id: "d4", name: "Aurora Cascade", artist: "Ambient Flow", duration: 310 },
  { id: "d5", name: "Pixel Pulse", artist: "8-bit Orchestra", duration: 163 },
];

interface MediaPlayerAppProps {
  theme: VdeskTheme;
}

export default function MediaPlayerApp({ theme }: MediaPlayerAppProps) {
  const [playlist, setPlaylist] = useState<Track[]>(DEMO_TRACKS);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0-100
  const [elapsed, setElapsed] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [visualizer, setVisualizer] = useState<number[]>([]);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentTrack = playlist[currentIdx];

  // Generate visualizer bars
  useEffect(() => {
    if (isPlaying) {
      const v = setInterval(() => {
        setVisualizer(Array.from({ length: 24 }, () => Math.random() * 100));
      }, 120);
      return () => clearInterval(v);
    } else {
      setVisualizer(Array.from({ length: 24 }, (_, i) => 20 + Math.sin(i * 0.5) * 15));
    }
  }, [isPlaying]);

  // Tick elapsed time (mock for demo tracks, real for uploaded)
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setElapsed(prev => {
          if (audioRef.current && currentTrack.src) {
            const pct = audioRef.current.duration
              ? (audioRef.current.currentTime / audioRef.current.duration) * 100
              : 0;
            setProgress(pct);
            return audioRef.current.currentTime;
          }
          const next = prev + 1;
          if (next >= currentTrack.duration) {
            handleNext();
            return 0;
          }
          setProgress((next / currentTrack.duration) * 100);
          return next;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, currentIdx, currentTrack]);

  // Audio element control
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume / 100;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (audioRef.current && currentTrack.src) {
      audioRef.current.src = currentTrack.src;
      if (isPlaying) audioRef.current.play();
    }
  }, [currentIdx]);

  const handlePlayPause = () => {
    if (audioRef.current && currentTrack.src) {
      isPlaying ? audioRef.current.pause() : audioRef.current.play();
    }
    setIsPlaying(p => !p);
  };

  const handleNext = () => {
    let next = currentIdx + 1;
    if (isShuffle) next = Math.floor(Math.random() * playlist.length);
    if (next >= playlist.length) next = isRepeat ? 0 : playlist.length - 1;
    setCurrentIdx(next);
    setElapsed(0);
    setProgress(0);
  };

  const handlePrev = () => {
    if (elapsed > 3) { setElapsed(0); setProgress(0); return; }
    let prev = currentIdx - 1;
    if (prev < 0) prev = isRepeat ? playlist.length - 1 : 0;
    setCurrentIdx(prev);
    setElapsed(0);
    setProgress(0);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    setProgress(pct);
    const newElapsed = (pct / 100) * currentTrack.duration;
    setElapsed(newElapsed);
    if (audioRef.current && currentTrack.src) {
      audioRef.current.currentTime = newElapsed;
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newTracks: Track[] = Array.from(files).map(f => ({
      id: `user-${Date.now()}-${f.name}`,
      name: f.name.replace(/\.[^.]+$/, ""),
      artist: "Local File",
      duration: 0,
      src: URL.createObjectURL(f),
    }));
    setPlaylist(prev => [...prev, ...newTracks]);
  };

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const isDark = theme !== "solarized-light";
  const isNeon = theme === "neon-cyber";

  const bg = isDark
    ? isNeon ? "bg-black" : "bg-[#0d1117]"
    : "bg-[#fdf6e3]";
  const textPrimary = isDark ? isNeon ? "text-[#f43f5e]" : "text-slate-100" : "text-[#073642]";
  const textSecondary = isDark ? isNeon ? "text-[#f43f5e]/60" : "text-slate-400" : "text-[#586e75]";
  const accent = isNeon ? "#f43f5e" : "#6366f1";
  const accentClass = isNeon ? "bg-[#f43f5e]" : "bg-indigo-500";
  const trackBg = isDark ? isNeon ? "bg-[#f43f5e]/10 border-[#f43f5e]/20" : "bg-slate-800/60 border-slate-700/40" : "bg-[#eee8d5] border-[#d5cbb6]";

  return (
    <div className={`flex flex-col h-full overflow-hidden select-none ${bg} ${textPrimary}`}>
      {audioRef.current === null && (
        <audio ref={audioRef} onEnded={handleNext} />
      )}
      <audio ref={audioRef} onEnded={handleNext} className="hidden" />

      {/* Visualizer */}
      <div className={`flex items-end justify-center gap-[3px] h-24 px-6 pt-4 pb-2 ${isNeon ? "border-b border-[#f43f5e]/20" : isDark ? "border-b border-slate-800" : "border-b border-[#d5cbb6]"}`}>
        {visualizer.map((h, i) => (
          <div
            key={i}
            className={`rounded-full transition-all ${accentClass}`}
            style={{
              width: 6,
              height: `${Math.max(6, (h / 100) * 80)}px`,
              opacity: isPlaying ? 0.6 + (h / 100) * 0.4 : 0.3,
              boxShadow: isPlaying && isNeon ? `0 0 6px ${accent}` : undefined,
            }}
          />
        ))}
      </div>

      {/* Track Info */}
      <div className="flex flex-col items-center px-6 py-4 gap-1">
        <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 shadow-inner mb-2"
          style={isNeon ? { background: "rgba(244,63,94,0.1)", boxShadow: "inset 0 0 20px rgba(244,63,94,0.1)" } : {}}>
          <Music className={`h-10 w-10 ${isNeon ? "text-[#f43f5e]" : "text-indigo-400"}`} />
        </div>
        <h2 className={`text-base font-bold truncate max-w-full text-center ${textPrimary}`}>
          {currentTrack.name}
        </h2>
        <p className={`text-xs ${textSecondary}`}>{currentTrack.artist}</p>
      </div>

      {/* Progress Bar */}
      <div className="px-6 flex flex-col gap-1">
        <div
          className={`h-1.5 rounded-full cursor-pointer ${isDark ? "bg-slate-800" : "bg-[#d5cbb6]"} overflow-hidden`}
          onClick={handleSeek}
        >
          <div
            className={`h-full rounded-full transition-all ${accentClass}`}
            style={{ width: `${progress}%`, boxShadow: isNeon ? `0 0 8px ${accent}` : undefined }}
          />
        </div>
        <div className={`flex justify-between text-[10px] ${textSecondary}`}>
          <span>{fmt(elapsed)}</span>
          <span>{fmt(currentTrack.duration || 0)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between px-6 py-3">
        <button
          onClick={() => setIsShuffle(s => !s)}
          className={`p-2 rounded-lg transition-colors ${isShuffle ? (isNeon ? "text-[#f43f5e] bg-[#f43f5e]/10" : "text-indigo-400 bg-indigo-500/10") : textSecondary}`}
          title="Shuffle"
        >
          <Shuffle className="h-4 w-4" />
        </button>
        <button onClick={handlePrev} className={`p-2 rounded-full hover:bg-slate-700/30 transition-colors ${textSecondary}`}>
          <SkipBack className="h-5 w-5" />
        </button>
        <button
          onClick={handlePlayPause}
          className={`p-3 rounded-full ${accentClass} text-white shadow-lg transition-transform hover:scale-105 active:scale-95`}
          style={{ boxShadow: isNeon ? `0 0 20px ${accent}80` : undefined }}
        >
          {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
        </button>
        <button onClick={handleNext} className={`p-2 rounded-full hover:bg-slate-700/30 transition-colors ${textSecondary}`}>
          <SkipForward className="h-5 w-5" />
        </button>
        <button
          onClick={() => setIsRepeat(r => !r)}
          className={`p-2 rounded-lg transition-colors ${isRepeat ? (isNeon ? "text-[#f43f5e] bg-[#f43f5e]/10" : "text-indigo-400 bg-indigo-500/10") : textSecondary}`}
          title="Repeat"
        >
          <Repeat className="h-4 w-4" />
        </button>
      </div>

      {/* Volume & actions */}
      <div className="flex items-center gap-3 px-6 pb-3">
        <button onClick={() => setIsMuted(m => !m)} className={textSecondary}>
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <div
          className={`flex-1 h-1.5 rounded-full cursor-pointer ${isDark ? "bg-slate-800" : "bg-[#d5cbb6]"}`}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const pct = ((e.clientX - rect.left) / rect.width) * 100;
            setVolume(Math.round(pct));
          }}
        >
          <div className={`h-full rounded-full ${accentClass}`} style={{ width: `${isMuted ? 0 : volume}%` }} />
        </div>
        <span className={`text-[10px] w-6 text-right ${textSecondary}`}>{isMuted ? 0 : volume}</span>

        <button
          onClick={() => setShowPlaylist(p => !p)}
          className={`ml-1 p-1.5 rounded-lg transition-colors ${showPlaylist ? (isNeon ? "text-[#f43f5e] bg-[#f43f5e]/10" : "text-indigo-400 bg-indigo-500/10") : textSecondary}`}
          title="Playlist"
        >
          <ListMusic className="h-4 w-4" />
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className={`p-1.5 rounded-lg transition-colors ${textSecondary} hover:text-sky-400`}
          title="Upload audio file"
        >
          <Upload className="h-4 w-4" />
        </button>
        <input ref={fileInputRef} type="file" accept="audio/*" multiple onChange={handleFileUpload} className="hidden" />
      </div>

      {/* Playlist panel */}
      {showPlaylist && (
        <div className={`flex-1 overflow-y-auto border-t ${isNeon ? "border-[#f43f5e]/20" : isDark ? "border-slate-800" : "border-[#d5cbb6]"}`}>
          {playlist.map((track, idx) => (
            <button
              key={track.id}
              onClick={() => { setCurrentIdx(idx); setElapsed(0); setProgress(0); setIsPlaying(true); }}
              className={`w-full flex items-center gap-3 px-5 py-2.5 text-left border-b transition-colors ${
                isNeon ? "border-[#f43f5e]/10 hover:bg-[#f43f5e]/10" : isDark ? "border-slate-800/50 hover:bg-slate-800/40" : "border-[#d5cbb6]/50 hover:bg-[#eee8d5]"
              } ${idx === currentIdx ? (isNeon ? "bg-[#f43f5e]/15" : isDark ? "bg-slate-800" : "bg-[#eee8d5]") : ""}`}
            >
              <div className={`w-6 h-6 rounded flex items-center justify-center shrink-0 text-xs font-bold ${
                idx === currentIdx ? accentClass + " text-white" : isDark ? "bg-slate-700 text-slate-400" : "bg-[#d5cbb6] text-[#586e75]"
              }`}>
                {idx === currentIdx && isPlaying ? "▶" : idx + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`text-xs font-semibold truncate ${idx === currentIdx ? (isNeon ? "text-[#f43f5e]" : "text-indigo-400") : textPrimary}`}>
                  {track.name}
                </div>
                <div className={`text-[10px] truncate ${textSecondary}`}>{track.artist}</div>
              </div>
              <span className={`text-[10px] shrink-0 ${textSecondary}`}>{track.duration ? fmt(track.duration) : "—"}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
