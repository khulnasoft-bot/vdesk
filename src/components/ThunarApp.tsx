import React, { useState, useEffect } from "react";
import {
  Folder,
  FileText,
  ArrowLeft,
  ChevronRight,
  Trash2,
  FolderPlus,
  FilePlus,
  ExternalLink,
  ChevronLeft,
  Image,
  Code2,
  Copy,
  Scissors,
  Clipboard,
} from "lucide-react";
import { FileSystem, FileSystemItem, VdeskTheme, AppId } from "../types";

interface ThunarAppProps {
  currentPath: string;
  setCurrentPath: (path: string) => void;
  fileSystem: FileSystem;
  setFileSystem: (fs: FileSystem) => void;
  openApp: (appId: AppId, params?: any) => void;
  theme: VdeskTheme;
}

export default function ThunarApp({
  currentPath,
  setCurrentPath,
  fileSystem,
  setFileSystem,
  openApp,
  theme,
}: ThunarAppProps) {
  const [selectedItem, setSelectedItem] = useState<FileSystemItem | null>(null);
  const [newFolderName, setNewFolderName] = useState("");
  const [showNewFolderInput, setShowNewFolderInput] = useState(false);
  const [newFileName, setNewFileName] = useState("");
  const [showNewFileInput, setShowNewFileInput] = useState(false);
  const [clipboard, setClipboard] = useState<{
    item: FileSystemItem;
    sourcePath: string;
    action: "copy" | "cut";
  } | null>(null);

  const folderContent = fileSystem[currentPath] || { items: [] };

  const handleSidebarClick = (folderName: string) => {
    setSelectedItem(null);
    if (folderName === "root") {
      setCurrentPath("/");
    } else {
      setCurrentPath(`/home/user/${folderName}`);
    }
  };

  const handleItemDblClick = (item: FileSystemItem) => {
    if (item.type === "directory") {
      setSelectedItem(null);
      const nextPath = currentPath === "/" ? `/${item.name}` : `${currentPath}/${item.name}`;
      setCurrentPath(nextPath);
    } else {
      // Trigger Mousepad note opener
      openApp("mousepad", { filename: item.name, directory: currentPath });
    }
  };

  const handleGoUp = () => {
    if (currentPath === "/") {
      return;
    }
    const parts = currentPath.split("/").filter(Boolean);
    parts.pop();
    const parentPath = "/" + parts.join("/");
    setCurrentPath(parentPath || "/");
    setSelectedItem(null);
  };

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) {
      return;
    }

    const name = newFolderName.trim();
    // check if duplicate
    if (folderContent.items.some((i) => i.name.toLowerCase() === name.toLowerCase())) {
      alert("A folder or file with this name already exists.");
      return;
    }

    const newItem: FileSystemItem = { name, type: "directory" };
    const nextItems = [...folderContent.items, newItem];
    const newPath = currentPath === "/" ? `/${name}` : `${currentPath}/${name}`;

    setFileSystem({
      ...fileSystem,
      [currentPath]: { items: nextItems },
      [newPath]: { items: [] },
    });

    setNewFolderName("");
    setShowNewFolderInput(false);
  };

  const handleCreateFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) {
      return;
    }

    let name = newFileName.trim();
    if (!name.includes(".")) {
      name += ".txt";
    }

    // check duplicate
    if (folderContent.items.some((i) => i.name.toLowerCase() === name.toLowerCase())) {
      alert("A folder or file with this name already exists.");
      return;
    }

    const newItem: FileSystemItem = {
      name,
      type: "file",
      content: "",
      mimeType: "text/plain",
      size: 0,
    };
    const nextItems = [...folderContent.items, newItem];

    setFileSystem({
      ...fileSystem,
      [currentPath]: { items: nextItems },
    });

    setNewFileName("");
    setShowNewFileInput(false);
  };

  const handleDeleteItem = () => {
    if (!selectedItem) {
      return;
    }

    const confirmed = confirm(`Are you sure you want to delete ${selectedItem.name}?`);
    if (!confirmed) {
      return;
    }

    const updatedItems = folderContent.items.filter((i) => i.name !== selectedItem.name);
    const newFs = { ...fileSystem };
    newFs[currentPath] = { items: updatedItems };

    if (selectedItem.type === "directory") {
      const subPath = currentPath === "/" ? `/${selectedItem.name}` : `${currentPath}/${selectedItem.name}`;
      Object.keys(newFs).forEach((k) => {
        if (k === subPath || k.startsWith(subPath + "/")) {
          delete newFs[k];
        }
      });
    }

    setFileSystem(newFs);
    setSelectedItem(null);
  };

  const handleCopy = () => {
    if (!selectedItem) return;
    setClipboard({
      item: selectedItem,
      sourcePath: currentPath,
      action: "copy",
    });
  };

  const handleCut = () => {
    if (!selectedItem) return;
    setClipboard({
      item: selectedItem,
      sourcePath: currentPath,
      action: "cut",
    });
  };

  const handlePaste = () => {
    if (!clipboard) return;

    const { item, sourcePath, action } = clipboard;
    const isFolder = item.type === "directory";

    // 1. Prevent pasting a directory in itself or its subtree
    if (isFolder) {
      const sourceFolderPath = sourcePath === "/" ? `/${item.name}` : `${sourcePath}/${item.name}`;
      if (currentPath === sourceFolderPath || currentPath.startsWith(sourceFolderPath + "/")) {
        alert("You cannot paste a folder inside itself or inside any of its subfolders.");
        return;
      }
    }

    // 2. Cut-pasting onto the same directory is a no-op
    if (action === "cut" && sourcePath === currentPath) {
      setClipboard(null);
      return;
    }

    const targetItems = folderContent.items;
    let targetName = item.name;
    let counter = 1;

    const nameWithoutExt = isFolder ? item.name : item.name.substring(0, item.name.lastIndexOf(".")) || item.name;
    const ext = isFolder ? "" : item.name.substring(item.name.lastIndexOf("."));

    // Find non-conflicting name
    while (targetItems.some((i) => i.name.toLowerCase() === targetName.toLowerCase())) {
      targetName = isFolder
        ? `${nameWithoutExt}_copy${counter}`
        : `${nameWithoutExt}_copy${counter}${ext}`;
      counter++;
    }

    const newFs = { ...fileSystem };
    const newItem: FileSystemItem = {
      ...item,
      name: targetName,
    };

    // 3. Insert pasted item entry in directory list
    newFs[currentPath] = {
      items: [...targetItems, newItem],
    };

    // 4. If directory, recursively copy all keys in fileSystem
    if (isFolder) {
      const sourceFolderPath = sourcePath === "/" ? `/${item.name}` : `${sourcePath}/${item.name}`;
      const destinationFolderPath = currentPath === "/" ? `/${targetName}` : `${currentPath}/${targetName}`;

      newFs[destinationFolderPath] = { items: [] };

      Object.keys(fileSystem).forEach((key) => {
        if (key === sourceFolderPath) {
          newFs[destinationFolderPath] = JSON.parse(JSON.stringify(fileSystem[key]));
        } else if (key.startsWith(sourceFolderPath + "/")) {
          const suffix = key.substring(sourceFolderPath.length);
          const nextKey = destinationFolderPath + suffix;
          newFs[nextKey] = JSON.parse(JSON.stringify(fileSystem[key]));
        }
      });
    }

    // 5. If cut action, remove source files and subfolder mappings
    if (action === "cut") {
      const originalSourceContent = newFs[sourcePath] || { items: [] };
      newFs[sourcePath] = {
        items: originalSourceContent.items.filter((i) => i.name !== item.name),
      };

      if (isFolder) {
        const sourceFolderPath = sourcePath === "/" ? `/${item.name}` : `${sourcePath}/${item.name}`;
        Object.keys(newFs).forEach((key) => {
          if (key === sourceFolderPath || key.startsWith(sourceFolderPath + "/")) {
            delete newFs[key];
          }
        });
      }

      // Clear clipboard buffer (cut-paste is unique)
      setClipboard(null);
    }

    setFileSystem(newFs);
    setSelectedItem(newItem);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isEditing = document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA";
      if (isEditing) return;

      if (e.ctrlKey || e.metaKey) {
        const key = e.key.toLowerCase();
        if (key === "c") {
          if (selectedItem) {
            e.preventDefault();
            handleCopy();
          }
        } else if (key === "x") {
          if (selectedItem) {
            e.preventDefault();
            handleCut();
          }
        } else if (key === "v") {
          if (clipboard) {
            e.preventDefault();
            handlePaste();
          }
        }
      } else if (e.key === "Delete") {
        if (selectedItem) {
          e.preventDefault();
          handleDeleteItem();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedItem, clipboard, currentPath, fileSystem]);

  const getFileIcon = (item: FileSystemItem) => {
    if (item.type === "directory") {
      return <Folder className="h-10 w-10 text-amber-500 fill-amber-500/25 shrink-0" />;
    }
    const name = item.name.toLowerCase();
    if (name.endsWith(".png") || name.endsWith(".jpg") || name.endsWith(".gif")) {
      return <Image className="h-10 w-10 text-emerald-400 shrink-0" />;
    }
    if (name.endsWith(".js") || name.endsWith(".ts") || name.endsWith(".py") || name.endsWith(".json")) {
      return <Code2 className="h-10 w-10 text-cyan-400 shrink-0" />;
    }
    return <FileText className="h-10 w-10 text-blue-400 shrink-0" />;
  };

  const quickLinks = [
    { name: "Root (/) ", key: "root", folder: "root" },
    { name: "Desktop", key: "desktop", folder: "Desktop" },
    { name: "Documents", key: "documents", folder: "Documents" },
    { name: "Downloads", key: "downloads", folder: "Downloads" },
    { name: "Pictures", key: "pictures", folder: "Pictures" },
    { name: "Projects", key: "projects", folder: "Projects" },
  ];

  // Accent Colors for active state based on vdesk Theme
  const isSolarized = theme === "solarized-light";

  return (
    <div
      className="flex flex-col h-full bg-slate-900 border-t border-slate-700/50 select-none"
      style={{
        backgroundColor: isSolarized ? "#fdf6e3" : undefined,
        color: isSolarized ? "#586e75" : "#cbd5e1",
      }}
    >
      {/* Thunar Address/Action Bar */}
      <div
        className="flex items-center gap-3 px-4 py-2 border-b bg-slate-950/40 relative z-10 border-slate-700/50"
        style={{ backgroundColor: isSolarized ? "#eee8d5" : undefined }}
      >
        <button
          onClick={handleGoUp}
          disabled={currentPath === "/"}
          className="p-1 px-2 rounded hover:bg-slate-700/30 text-xs flex items-center gap-1 bg-slate-800/40 disabled:opacity-30 disabled:hover:bg-transparent"
          style={{ borderColor: isSolarized ? "#93a1a1" : undefined }}
        >
          <ChevronLeft className="h-4 w-4" /> Up
        </button>

        {/* Current Path Identifier Address Bar */}
        <div
          className="flex-1 flex items-center gap-1.5 px-3 py-1 bg-slate-900/60 rounded text-xs overflow-hidden border border-slate-800 whitespace-nowrap"
          style={{
            backgroundColor: isSolarized ? "#fdf6e3" : undefined,
            borderColor: isSolarized ? "#93a1a1" : undefined,
          }}
        >
          <span className="text-gray-500 select-none">vdesk:/</span>
          {currentPath.split("/").filter(Boolean).map((part, index, arr) => (
            <React.Fragment key={index}>
              <span className="text-gray-400 font-medium">{part}</span>
              {index < arr.length - 1 && <ChevronRight className="h-3 w-3 text-gray-600 shrink-0" />}
            </React.Fragment>
          ))}
          {currentPath === "/" && <span className="text-gray-400 font-medium">root</span>}
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => {
              setShowNewFolderInput(false);
              setShowNewFileInput(!showNewFileInput);
            }}
            title="Create New File"
            className="p-1 px-2 hover:bg-slate-700/30 text-xs rounded flex items-center gap-1 bg-slate-800/40 cursor-pointer"
          >
            <FilePlus className="h-4 w-4 text-sky-400" /> + File
          </button>
          <button
            onClick={() => {
              setShowNewFileInput(false);
              setShowNewFolderInput(!showNewFolderInput);
            }}
            title="Create New Folder"
            className="p-1 px-2 hover:bg-slate-700/30 text-xs rounded flex items-center gap-1 bg-slate-800/40 cursor-pointer"
          >
            <FolderPlus className="h-4 w-4 text-amber-400" /> + Folder
          </button>
          <button
            onClick={handleCopy}
            disabled={!selectedItem}
            title="Copy Selected Item (Ctrl+C)"
            className="p-1 px-2 hover:bg-indigo-950/40 disabled:opacity-30 text-xs rounded flex items-center gap-1 bg-slate-800/40 cursor-pointer disabled:cursor-not-allowed"
          >
            <Copy className="h-4 w-4 text-indigo-400" /> Copy
          </button>
          <button
            onClick={handleCut}
            disabled={!selectedItem}
            title="Cut Selected Item (Ctrl+X)"
            className="p-1 px-2 hover:bg-amber-950/40 disabled:opacity-30 text-xs rounded flex items-center gap-1 bg-slate-800/40 cursor-pointer disabled:cursor-not-allowed"
          >
            <Scissors className="h-4 w-4 text-amber-500" /> Cut
          </button>
          <button
            onClick={handlePaste}
            disabled={!clipboard}
            title="Paste Saved Items (Ctrl+V)"
            className="p-1 px-2 hover:bg-emerald-950/40 disabled:opacity-30 text-xs rounded flex items-center gap-1 bg-slate-800/40 cursor-pointer disabled:cursor-not-allowed"
          >
            <Clipboard className="h-4 w-4 text-emerald-400" /> Paste
          </button>
          <button
            onClick={handleDeleteItem}
            disabled={!selectedItem}
            title="Delete Selected Item (Delete)"
            className="p-1 px-2 hover:bg-rose-950/40 dark:disabled:hover:bg-transparent disabled:opacity-30 text-xs rounded flex items-center gap-1 bg-slate-800/40 cursor-pointer disabled:cursor-not-allowed"
          >
            <Trash2 className="h-4 w-4 text-rose-500" /> Delete
          </button>
        </div>
      </div>

      <div className="flex-1 flex min-h-0">
        {/* Left Sidebar Links with Integrated Preview Pane */}
        <div
          className="w-52 md:w-56 bg-slate-950/20 border-r flex flex-col justify-between overflow-hidden border-slate-750/30"
          style={{
            backgroundColor: isSolarized ? "#eee8d5" : undefined,
            borderColor: isSolarized ? "#d5cbb6" : undefined,
          }}
        >
          {/* Places Links */}
          <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto w-full">
            <div className="font-display font-medium uppercase tracking-wider text-slate-500 mb-2 pl-2 text-[10px]">
              Places
            </div>
            {quickLinks.map((link) => {
              const normalizedPath =
                link.folder === "root" ? "/" : `/home/user/${link.folder}`;
              const isActive = currentPath === normalizedPath;
              return (
                <button
                  key={link.key}
                  onClick={() => handleSidebarClick(link.folder)}
                  className={`w-full text-left p-2 rounded flex items-center gap-2 border border-transparent transition-all text-xs ${
                    isActive
                      ? "bg-sky-500/15 border-sky-500/25 text-sky-400 font-semibold shadow-sm"
                      : "hover:bg-slate-800/35 text-slate-400 hover:text-slate-200"
                  }`}
                  style={{
                    backgroundColor: isActive && isSolarized ? "#268bd2" : undefined,
                    color: isActive && isSolarized ? "#ffffff" : isSolarized ? "#586e75" : undefined,
                  }}
                >
                  <Folder className="h-4 w-4 shrink-0 text-amber-500/80 fill-amber-500/10" />
                  <span>{link.name}</span>
                </button>
              );
            })}
          </nav>

          {/* Integrated Selected File Preview Pane */}
          <div 
            className="border-t p-3 border-slate-850 bg-slate-950/15 shrink-0 w-full"
            style={{ 
              borderColor: isSolarized ? "#d5cbb6" : undefined,
              backgroundColor: isSolarized ? "#eee8d5" : undefined,
            }}
          >
            <div className="font-display font-medium uppercase tracking-wider text-slate-500 mb-2 pl-1 text-[10px]">
              File Preview
            </div>
            {(() => {
              if (!selectedItem) {
                return (
                  <div className="text-slate-550 text-[10px] p-2.5 text-center select-none bg-slate-950/25 border border-dashed border-slate-800/35 rounded-md">
                    <p className="font-sans font-semibold mb-1" style={{ color: isSolarized ? "#586e75" : undefined }}>No Selection</p>
                    <p className="text-[9px] opacity-65">Click any file or folder</p>
                  </div>
                );
              }

              const { name, type, content, size } = selectedItem;
              const isFolder = type === "directory";
              const nameLower = name.toLowerCase();
              const isImage = nameLower.endsWith(".png") || nameLower.endsWith(".jpg") || nameLower.endsWith(".jpeg") || nameLower.endsWith(".gif");

              const formatBytes = (bytes?: number) => {
                if (bytes === undefined) return "0 Bytes";
                if (bytes === 0) return "0 Bytes";
                const k = 1024;
                const sizes = ["Bytes", "KB", "MB"];
                const i = Math.floor(Math.log(bytes) / Math.log(k));
                return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
              };

              if (isFolder) {
                return (
                  <div 
                    className="p-2 bg-slate-950/30 border border-slate-800/40 rounded-md"
                    style={{ borderColor: isSolarized ? "#d5cbb6" : undefined }}
                  >
                    <div 
                      className="flex items-center gap-1.5 font-bold text-amber-500 font-sans text-xs"
                      style={{ color: isSolarized ? "#b58900" : undefined }}
                    >
                      <Folder className="h-3.5 w-3.5 fill-amber-500/10 shrink-0" />
                      <span className="truncate" title={name}>{name}</span>
                    </div>
                    <div className="text-[10px] mt-1 text-slate-400 font-mono" style={{ color: isSolarized ? "#93a1a1" : undefined }}>
                      <div>Type: Directory</div>
                    </div>
                  </div>
                );
              }

              if (isImage) {
                let imgSrc = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=260&q=80";
                if (nameLower.includes("nature") || nameLower.includes("tree") || nameLower.includes("alpine")) {
                  imgSrc = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=260&q=80";
                } else if (nameLower.includes("sunset") || nameLower.includes("orange")) {
                  imgSrc = "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=260&q=80";
                } else if (nameLower.includes("matrix") || nameLower.includes("cyber") || nameLower.includes("neon")) {
                  imgSrc = "https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=260&q=80";
                } else if (nameLower.includes("code") || nameLower.includes("script") || nameLower.includes("tech")) {
                  imgSrc = "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=260&q=80";
                }

                return (
                  <div 
                    className="p-2 space-y-1.5 bg-slate-950/35 border border-slate-800/40 rounded-md flex flex-col"
                    style={{ borderColor: isSolarized ? "#d5cbb6" : undefined }}
                  >
                    <div 
                      className="flex items-center gap-1 font-bold text-emerald-400 font-sans text-[11px]"
                      style={{ color: isSolarized ? "#859900" : undefined }}
                    >
                      <Image className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate" title={name}>{name}</span>
                    </div>
                    
                    <div 
                      className="w-full h-16 rounded border border-slate-800 bg-slate-950/50 flex items-center justify-center overflow-hidden relative group"
                      style={{ borderColor: isSolarized ? "#d5cbb6" : undefined }}
                    >
                      <img 
                        src={imgSrc} 
                        alt={name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 select-none"
                      />
                    </div>

                    <div className="text-[9px] text-slate-400 font-mono" style={{ color: isSolarized ? "#93a1a1" : undefined }}>
                      <div>Size: {formatBytes(size || name.length * 123)}</div>
                    </div>
                  </div>
                );
              }

              const isCode = nameLower.endsWith(".js") || nameLower.endsWith(".ts") || nameLower.endsWith(".py") || nameLower.endsWith(".json") || nameLower.endsWith(".html") || nameLower.endsWith(".css");
              const excerptLines = content ? content.split("\n").slice(0, 4) : [];
              const excerptText = excerptLines.join("\n");
              const isLonger = content && content.split("\n").length > 4;

              return (
                <div 
                  className="p-2 space-y-1.5 bg-slate-950/35 border border-slate-800/40 rounded-md flex flex-col"
                  style={{ borderColor: isSolarized ? "#d5cbb6" : undefined }}
                >
                  <div 
                    className="flex items-center gap-1 font-bold text-sky-400 font-sans text-[11px]"
                    style={{ color: isSolarized ? "#268bd2" : undefined }}
                  >
                    {isCode ? <Code2 className="h-3.5 w-3.5 shrink-0" /> : <FileText className="h-3.5 w-3.5 shrink-0" />}
                    <span className="truncate text-[10px]" title={name}>{name}</span>
                  </div>

                  <div 
                    className="w-full p-1.5 rounded border border-slate-850 bg-slate-950/60 font-mono text-[8px] text-slate-300 leading-normal overflow-hidden h-16 select-text max-h-16"
                    style={{ 
                      backgroundColor: isSolarized ? "#fdf6e3" : undefined, 
                      borderColor: isSolarized ? "#d5cbb6" : undefined,
                      color: isSolarized ? "#586e75" : undefined
                    }}
                  >
                    {excerptText ? (
                      <pre className="whitespace-pre-wrap break-all h-full overflow-y-auto overflow-x-hidden selection:bg-slate-700 select-all">
                        {excerptText}
                        {isLonger && "\n..."}
                      </pre>
                    ) : (
                      <span className="italic text-slate-500 font-sans text-[9px]">(empty file)</span>
                    )}
                  </div>

                  <div className="text-[9px] text-slate-400 font-mono flex items-center justify-between" style={{ color: isSolarized ? "#93a1a1" : undefined }}>
                    <span>{formatBytes(size || content?.length || 0)}</span>
                    <span className="opacity-60">{isCode ? "code" : "text"}</span>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Folder Content Explorer Grid */}
        <div className="flex-1 flex flex-col min-h-0 relative">
          {/* Create File File Inputs */}
          {showNewFileInput && (
            <form
              onSubmit={handleCreateFile}
              className="p-3 bg-slate-950/30 border-b flex items-center gap-3 border-slate-800/80 shrink-0"
              style={{ backgroundColor: isSolarized ? "#eee8d5" : undefined }}
            >
              <FilePlus className="h-4 w-4 text-indigo-400 shrink-0" />
              <input
                type="text"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="filename.txt (e.g. log.md)..."
                className="flex-1 text-xs bg-slate-900 border border-slate-800 rounded p-1.5 outline-none focus:border-sky-500 text-slate-200"
                style={{ backgroundColor: isSolarized ? "#fdf6e3" : undefined, color: isSolarized ? "#586e75" : undefined }}
                autoFocus
              />
              <button className="px-3 py-1 bg-sky-500 hover:bg-sky-600 text-white rounded text-xs font-semibold">
                Create File
              </button>
            </form>
          )}

          {/* Create Folder Folder Inputs */}
          {showNewFolderInput && (
            <form
              onSubmit={handleCreateFolder}
              className="p-3 bg-slate-950/30 border-b flex items-center gap-3 border-slate-800/80 shrink-0"
              style={{ backgroundColor: isSolarized ? "#eee8d5" : undefined }}
            >
              <FolderPlus className="h-4 w-4 text-amber-400 shrink-0" />
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Folder name..."
                className="flex-1 text-xs bg-slate-900 border border-slate-800 rounded p-1.5 outline-none focus:border-sky-500 text-slate-200"
                style={{ backgroundColor: isSolarized ? "#fdf6e3" : undefined, color: isSolarized ? "#586e75" : undefined }}
                autoFocus
              />
              <button className="px-3 py-1 bg-sky-500 hover:bg-sky-600 text-white rounded text-xs font-semibold">
                Create Folder
              </button>
            </form>
          )}

          {/* Grid of contents */}
          <div className="flex-1 overflow-y-auto p-4 min-h-0">
            {folderContent.items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-2">
                <Folder className="h-10 w-10 opacity-30 text-gray-400" />
                <span className="text-xs">Empty Folder</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                {folderContent.items.map((item) => {
                  const isSelected = selectedItem?.name === item.name;
                  const isCut = clipboard && clipboard.action === "cut" && clipboard.sourcePath === currentPath && clipboard.item.name === item.name;
                  return (
                    <div
                      key={item.name}
                      onClick={() => !isCut && setSelectedItem(item)}
                      onDoubleClick={() => !isCut && handleItemDblClick(item)}
                      className={`flex flex-col items-center text-center p-3 rounded cursor-pointer select-none transition-all group ${
                        isCut
                          ? "opacity-35 saturate-50 hover:opacity-50 cursor-not-allowed"
                          : isSelected
                          ? "bg-sky-500/20 border border-sky-500/30 text-sky-400 shadow-sm"
                          : "hover:bg-slate-800/25 border border-transparent text-slate-300 hover:text-white"
                      }`}
                      style={{
                        backgroundColor: !isCut && isSelected && isSolarized ? "#eee8d5" : undefined,
                        color: !isCut && isSelected && isSolarized ? "#268bd2" : isSolarized ? "#586e75" : undefined,
                        borderColor: !isCut && isSelected && isSolarized ? "#268bd2" : undefined,
                      }}
                    >
                      {getFileIcon(item)}
                      <span className="text-xs font-medium font-sans mt-2 break-all overflow-hidden text-ellipsis line-clamp-2 max-w-full px-1">
                        {item.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer status bar details */}
          <div
            className="h-7 bg-slate-950/60 border-t flex items-center justify-between px-3 text-[11px] text-slate-500 select-none border-slate-800/80"
            style={{ backgroundColor: isSolarized ? "#eee8d5" : undefined, borderColor: isSolarized ? "#d5cbb6" : undefined }}
          >
            <span>{folderContent.items.length} items</span>
            {clipboard ? (
              <span className="text-amber-500 font-semibold flex items-center gap-1.5" style={{ color: isSolarized ? "#b58900" : undefined }}>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                {clipboard.action === "cut" ? "Moving (Cut): " : "Copied: "}{clipboard.item.name}
              </span>
            ) : selectedItem ? (
              <span className="font-semibold text-sky-400/90" style={{ color: isSolarized ? "#268bd2" : undefined }}>
                Selected: {selectedItem.name} {selectedItem.type === "file" ? " (Text file)" : " (Folder)"}
              </span>
            ) : (
              <span>Double-click file to edit</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
