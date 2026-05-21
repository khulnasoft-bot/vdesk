import React, { useState, useEffect } from "react";
import { Save, FileText, ChevronRight, Check } from "lucide-react";
import { FileSystem, FileSystemItem, VdeskTheme } from "../types";

interface MousepadAppProps {
  params?: {
    filename?: string;
    directory?: string;
  };
  fileSystem: FileSystem;
  setFileSystem: (fs: FileSystem) => void;
  theme: VdeskTheme;
}

export default function MousepadApp({
  params,
  fileSystem,
  setFileSystem,
  theme,
}: MousepadAppProps) {
  const [content, setContent] = useState("");
  const [filename, setFilename] = useState("untitled.txt");
  const [directory, setDirectory] = useState("/home/user/Desktop");
  const [isSavedStatus, setIsSavedStatus] = useState(true);
  const [showSavedNotification, setShowSavedNotification] = useState(false);

  // Load file content if direct-opened from Thunar
  useEffect(() => {
    if (params?.filename && params?.directory) {
      setFilename(params.filename);
      setDirectory(params.directory);

      const folder = fileSystem[params.directory];
      if (folder) {
        const file = folder.items.find((i) => i.name === params.filename && i.type === "file");
        if (file) {
          setContent(file.content || "");
          setIsSavedStatus(true);
          return;
        }
      }
    }
  }, [params, fileSystem]);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    setIsSavedStatus(false);
  };

  const handleSave = () => {
    if (!filename.trim()) {
      alert("Please specify a valid file name.");
      return;
    }

    const currentFolder = fileSystem[directory] || { items: [] };
    const cleanName = filename.trim();

    // Check if file exists, if yes overwrite, if not append
    const fileIndex = currentFolder.items.findIndex(
      (i) => i.name.toLowerCase() === cleanName.toLowerCase() && i.type === "file"
    );

    let updatedList = [...currentFolder.items];
    const newFileNode: FileSystemItem = {
      name: cleanName,
      type: "file",
      content,
      mimeType: "text/plain",
      size: content.length,
    };

    if (fileIndex > -1) {
      updatedList[fileIndex] = newFileNode;
    } else {
      updatedList.push(newFileNode);
    }

    setFileSystem({
      ...fileSystem,
      [directory]: { items: updatedList },
    });

    setIsSavedStatus(true);
    setShowSavedNotification(true);
    setTimeout(() => {
      setShowSavedNotification(false);
    }, 2000);
  };

  const isSolarized = theme === "solarized-light";

  return (
    <div
      className="flex flex-col h-full bg-[#181a1f] text-slate-300 select-text overflow-hidden"
      style={{
        backgroundColor: isSolarized ? "#fdf6e3" : undefined,
        color: isSolarized ? "#586e75" : undefined,
      }}
    >
      {/* Editorial Menu / Action Controls */}
      <div
        className="flex items-center justify-between px-4 py-2 bg-slate-950/40 border-b border-slate-800/80 shrink-0 select-none text-xs gap-3"
        style={{
          backgroundColor: isSolarized ? "#eee8d5" : undefined,
          borderColor: isSolarized ? "#d5cbb6" : undefined,
        }}
      >
        <div className="flex items-center gap-2 overflow-hidden">
          <FileText className="h-4 w-4 text-emerald-400 shrink-0" />
          <input
            type="text"
            value={filename}
            onChange={(e) => {
              setFilename(e.target.value);
              setIsSavedStatus(false);
            }}
            placeholder="document.txt"
            className="bg-transparent border-none focus:outline-none outline-none font-bold text-slate-100 max-w-[160px] truncate"
            style={{ color: isSolarized ? "#073642" : undefined }}
          />
          <span className="text-gray-500 font-medium shrink-0">in</span>
          <span className="text-gray-400 font-mono text-[10px] truncate max-w-[200px]" title={directory}>
            {directory}
          </span>
          {!isSavedStatus && <span className="text-amber-500 text-[10px] animate-pulse select-none shrink-0">• Modified</span>}
        </div>

        <div className="flex items-center gap-2">
          {showSavedNotification && (
            <span className="text-emerald-500 text-[10px] flex items-center gap-1 shrink-0">
              <Check className="h-3.5 w-3.5" /> Saved safely
            </span>
          )}
          <button
            onClick={handleSave}
            className="p-1 px-3 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white font-semibold text-xs rounded shadow flex items-center gap-1.5 transition-all text-center select-none"
          >
            <Save className="h-3.5 w-3.5" /> Save File
          </button>
        </div>
      </div>

      {/* Main Text Area Canvas with line columns */}
      <div className="flex-1 flex min-h-0 relative">
        <textarea
          value={content}
          onChange={handleContentChange}
          placeholder="Start writing files, markdown documents, scripts or config settings..."
          className="flex-1 resize-none bg-transparent outline-none focus:outline-none p-5 text-sm font-mono leading-7 focus:ring-0 ring-offset-0 placeholder:text-gray-600"
          style={{
            backgroundColor: isSolarized ? "#fdf6e3" : "#0d1117",
            color: isSolarized ? "#657b83" : "#abb2bf",
          }}
          autoFocus
        />
      </div>

      {/* Mousepad footer state */}
      <div
        className="h-7 bg-slate-950/60 border-t flex items-center justify-between px-3 text-[11px] text-slate-500 select-none border-slate-800/80"
        style={{
          backgroundColor: isSolarized ? "#eee8d5" : undefined,
          borderColor: isSolarized ? "#d5cbb6" : undefined,
        }}
      >
        <span>UTF-8 Encoding • Mono Fonts</span>
        <span>
          Chars: {content.length} | Lines: {content.split("\n").length}
        </span>
      </div>
    </div>
  );
}
