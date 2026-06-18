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
  Eye,
  EyeOff,
  LayoutGrid,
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
  const [selectedItems, setSelectedItems] = useState<FileSystemItem[]>([]);
  const [newFolderName, setNewFolderName] = useState("");
  const [showNewFolderInput, setShowNewFolderInput] = useState(false);
  const [newFileName, setNewFileName] = useState("");
  const [showNewFileInput, setShowNewFileInput] = useState(false);
  const [showHidden, setShowHidden] = useState(false);
  const [clipboard, setClipboard] = useState<{
    items: FileSystemItem[];
    sourcePath: string;
    action: "copy" | "cut";
  } | null>(null);

  const [itemsToDelete, setItemsToDelete] = useState<FileSystemItem[]>([]);
  const [itemDetails, setItemDetails] = useState<FileSystemItem | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    item: FileSystemItem | null;
  } | null>(null);

  const [draggedItems, setDraggedItems] = useState<FileSystemItem[]>([]);
  const [draggedSourcePath, setDraggedSourcePath] = useState<string>("");
  const [dragOverItem, setDragOverItem] = useState<FileSystemItem | null>(null);
  const [dragOverSidebarPath, setDragOverSidebarPath] = useState<string | null>(null);

  const [focusedOptionIndex, setFocusedOptionIndex] = useState<number>(-1);

  useEffect(() => {
    if (!contextMenu) {
      setFocusedOptionIndex(-1);
    }
  }, [contextMenu]);

  interface ContextMenuOption {
    label: string;
    icon: React.ReactNode;
    action: () => void;
    disabled?: boolean;
    className?: string;
    dividerBefore?: boolean;
  }

  const getContextMenuOptions = (): ContextMenuOption[] => {
    if (!contextMenu) return [];

    if (contextMenu.item) {
      return [
        {
          label: "Open",
          icon: <ChevronRight className="h-3.5 w-3.5" />,
          action: () => {
            if (contextMenu.item) {
              if (contextMenu.item.type === "directory") {
                setSelectedItem(null);
                setSelectedItems([]);
                const nextPath = currentPath === "/" ? `/${contextMenu.item.name}` : `${currentPath}/${contextMenu.item.name}`;
                setCurrentPath(nextPath);
              } else {
                openApp("mousepad", { filename: contextMenu.item.name, directory: currentPath });
              }
            }
          }
        },
        {
          label: "Copy",
          icon: <Copy className="h-3.5 w-3.5 text-indigo-400" />,
          action: () => handleCopy()
        },
        {
          label: "Cut",
          icon: <Scissors className="h-3.5 w-3.5 text-amber-500" />,
          action: () => handleCut()
        },
        {
          label: "Delete",
          icon: <Trash2 className="h-3.5 w-3.5 text-rose-500" />,
          action: () => {
            if (selectedItems.length > 0) {
              openDeleteConfirmation(selectedItems);
            }
          },
          className: "text-rose-400 font-medium",
        },
        {
          label: "Details & Properties",
          icon: <Eye className="h-3.5 w-3.5 text-cyan-400" />,
          dividerBefore: true,
          action: () => {
            if (contextMenu.item) {
              setItemDetails(contextMenu.item);
            }
          }
        }
      ];
    } else {
      return [
        {
          label: "Create New File",
          icon: <FilePlus className="h-3.5 w-3.5 text-indigo-400" />,
          action: () => {
            setShowNewFolderInput(false);
            setShowNewFileInput(true);
          }
        },
        {
          label: "Create New Folder",
          icon: <FolderPlus className="h-3.5 w-3.5 text-amber-500" />,
          action: () => {
            setShowNewFileInput(false);
            setShowNewFolderInput(true);
          }
        },
        {
          label: "Paste Files",
          icon: <Clipboard className="h-3.5 w-3.5 text-emerald-400" />,
          action: () => handlePaste(),
          disabled: !clipboard
        },
        {
          label: "Folder Properties",
          icon: <Eye className="h-3.5 w-3.5 text-cyan-400" />,
          dividerBefore: true,
          action: () => {
            const currentFolderItem: FileSystemItem = {
              name: currentPath === "/" ? "root (/)" : currentPath.split("/").pop() || "Directory",
              type: "directory",
              size: folderContent.items.length,
            };
            setItemDetails(currentFolderItem);
          }
        }
      ];
    }
  };

  const formatBytes = (bytes?: number) => {
    if (bytes === undefined) return "0 Bytes";
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const handleContextMenu = (e: React.MouseEvent, item: FileSystemItem | null) => {
    e.preventDefault();
    e.stopPropagation();

    if (item) {
      const isSelected = selectedItems.some((i) => i.name === item.name);
      if (!isSelected) {
        setSelectedItems([item]);
        setSelectedItem(item);
      }
    }

    const container = e.currentTarget.closest(".ThunarApp-container");
    if (container) {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setContextMenu({ x, y, item });
    } else {
      setContextMenu({ x: e.clientX, y: e.clientY, item });
    }
  };

  const folderContent = fileSystem[currentPath] || { items: [] };
  const visibleItems = folderContent.items.filter(item => showHidden || !item.name.startsWith('.'));

  const handleSidebarClick = (folderName: string) => {
    setSelectedItem(null);
    setSelectedItems([]);
    if (folderName === "root") {
      setCurrentPath("/");
    } else {
      setCurrentPath(`/home/user/${folderName}`);
    }
  };

  const handleItemDblClick = (item: FileSystemItem) => {
    if (item.type === "directory") {
      setSelectedItem(null);
      setSelectedItems([]);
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
    setSelectedItems([]);
  };

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) {
      return;
    }

    const name = newFolderName.trim();
    // check if duplicate
    if (folderContent.items.some((i) => i.name.toLowerCase() === name.toLowerCase())) {
      setErrorMessage("A folder or file with this name already exists.");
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
      setErrorMessage("A folder or file with this name already exists.");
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

  const openDeleteConfirmation = (itemOrItems: FileSystemItem | FileSystemItem[]) => {
    if (Array.isArray(itemOrItems)) {
      setItemsToDelete(itemOrItems);
    } else {
      setItemsToDelete([itemOrItems]);
    }
  };

  const confirmDeleteItem = () => {
    if (itemsToDelete.length === 0) return;

    const deleteNames = new Set(itemsToDelete.map((i) => i.name));
    const updatedItems = folderContent.items.filter((i) => !deleteNames.has(i.name));
    const newFs = { ...fileSystem };
    newFs[currentPath] = { items: updatedItems };

    itemsToDelete.forEach((deletedItem) => {
      if (deletedItem.type === "directory") {
        const subPath = currentPath === "/" ? `/${deletedItem.name}` : `${currentPath}/${deletedItem.name}`;
        Object.keys(newFs).forEach((k) => {
          if (k === subPath || k.startsWith(subPath + "/")) {
            delete newFs[k];
          }
        });
      }
    });

    setFileSystem(newFs);

    const nextSelected = selectedItems.filter((i) => !deleteNames.has(i.name));
    setSelectedItems(nextSelected);
    setSelectedItem(nextSelected[nextSelected.length - 1] || null);
    setItemsToDelete([]);
  };

  const moveItems = (itemsToMove: FileSystemItem[], sourcePath: string, targetPath: string) => {
    if (sourcePath === targetPath) return;

    const newFs = { ...fileSystem };
    const movedItemsList: FileSystemItem[] = [];

    for (const item of itemsToMove) {
      const isFolder = item.type === "directory";

      if (isFolder) {
        const sourceFolderPath = sourcePath === "/" ? `/${item.name}` : `${sourcePath}/${item.name}`;
        if (targetPath === sourceFolderPath || targetPath.startsWith(sourceFolderPath + "/")) {
          setErrorMessage(`You cannot move folder '${item.name}' inside itself or inside any of its subfolders.`);
          continue;
        }
      }

      const targetItems = newFs[targetPath]?.items || [];
      let targetName = item.name;
      let counter = 1;

      const nameWithoutExt = isFolder ? item.name : item.name.substring(0, item.name.lastIndexOf(".")) || item.name;
      const ext = isFolder ? "" : item.name.substring(item.name.lastIndexOf("."));

      while (targetItems.some((i) => i.name.toLowerCase() === targetName.toLowerCase())) {
        targetName = isFolder
          ? `${nameWithoutExt}_copy${counter}`
          : `${nameWithoutExt}_copy${counter}${ext}`;
        counter++;
      }

      const newItem: FileSystemItem = {
        ...item,
        name: targetName,
      };

      newFs[targetPath] = {
        items: [...(newFs[targetPath]?.items || []), newItem],
      };

      movedItemsList.push(newItem);

      if (isFolder) {
        const sourceFolderPath = sourcePath === "/" ? `/${item.name}` : `${sourcePath}/${item.name}`;
        const destinationFolderPath = targetPath === "/" ? `/${targetName}` : `${targetPath}/${targetName}`;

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

      const originalSourceContent = newFs[sourcePath] || { items: [] };
      newFs[sourcePath] = {
        items: originalSourceContent.items.filter((i) => i.name !== item.name),
      };

      if (isFolder) {
        const sourceFolderPath = sourcePath === "/" ? `/${item.name}` : `${sourcePath}/${item.name}`;
        Object.keys(newFs).forEach((key) => {
          const destinationFolderPath = targetPath === "/" ? `/${targetName}` : `${targetPath}/${targetName}`;
          if ((key === sourceFolderPath || key.startsWith(sourceFolderPath + "/")) && !key.startsWith(destinationFolderPath)) {
            delete newFs[key];
          }
        });
      }
    }

    setFileSystem(newFs);

    if (targetPath === currentPath) {
      setSelectedItems(movedItemsList);
      setSelectedItem(movedItemsList[movedItemsList.length - 1] || null);
    } else {
      setSelectedItems([]);
      setSelectedItem(null);
    }
  };

  const handleDragStart = (e: React.DragEvent, item: FileSystemItem) => {
    let itemsToDrag = selectedItems;
    if (!selectedItems.some((i) => i.name === item.name)) {
      itemsToDrag = [item];
      setSelectedItems([item]);
      setSelectedItem(item);
    }
    setDraggedItems(itemsToDrag);
    setDraggedSourcePath(currentPath);

    // Standard drag initialization
    e.dataTransfer.setData("text/plain", item.name);
    e.dataTransfer.effectAllowed = "move";

    // Create custom visual badge when dragging multiple files
    if (itemsToDrag.length > 1) {
      const isSolarizedMode = theme === "solarized-light";
      const dragBadge = document.createElement("div");
      dragBadge.id = "vdesk-drag-ghost-badge";
      dragBadge.style.position = "absolute";
      dragBadge.style.top = "-1000px";
      dragBadge.style.left = "-1000px";
      dragBadge.style.display = "flex";
      dragBadge.style.alignItems = "center";
      dragBadge.style.gap = "8px";
      dragBadge.style.padding = "6px 12px";
      dragBadge.style.background = isSolarizedMode ? "#eee8d5" : "#0f172a";
      dragBadge.style.color = isSolarizedMode ? "#268bd2" : "#38bdf8";
      dragBadge.style.border = isSolarizedMode ? "1.5px solid #268bd2" : "1.5px solid #38bdf8";
      dragBadge.style.borderRadius = "8px";
      dragBadge.style.fontSize = "12px";
      dragBadge.style.fontWeight = "bold";
      dragBadge.style.fontFamily = "system-ui, sans-serif";
      dragBadge.style.boxShadow = "0 8px 16px rgba(0, 0, 0, 0.3)";
      dragBadge.style.pointerEvents = "none";
      dragBadge.style.zIndex = "99999";
      
      dragBadge.innerHTML = `
        <span style="font-size: 14px;">📁</span>
        <span>Moving ${itemsToDrag.length} items</span>
      `;
      
      document.body.appendChild(dragBadge);
      e.dataTransfer.setDragImage(dragBadge, 15, 15);
      
      // Clean up after the current execution context (drag image captured)
      setTimeout(() => {
        if (dragBadge.parentNode) {
          dragBadge.parentNode.removeChild(dragBadge);
        }
      }, 0);
    }
  };

  const handleDragEnd = () => {
    setDraggedItems([]);
    setDraggedSourcePath("");
    setDragOverItem(null);
    setDragOverSidebarPath(null);
  };

  const isValidDropTarget = (targetItem: FileSystemItem) => {
    if (targetItem.type !== "directory") return false;
    if (draggedItems.some((i) => i.name === targetItem.name)) return false;

    const targetFolderPath = currentPath === "/" ? `/${targetItem.name}` : `${currentPath}/${targetItem.name}`;

    for (const draggedItem of draggedItems) {
      if (draggedItem.type === "directory") {
        const sourceFolderPath = draggedSourcePath === "/" ? `/${draggedItem.name}` : `${draggedSourcePath}/${draggedItem.name}`;
        if (targetFolderPath === sourceFolderPath || targetFolderPath.startsWith(sourceFolderPath + "/")) {
          return false;
        }
      }
    }

    return true;
  };

  const handleDragOver = (e: React.DragEvent, item: FileSystemItem) => {
    if (isValidDropTarget(item)) {
      e.preventDefault();
      if (dragOverItem?.name !== item.name) {
        setDragOverItem(item);
      }
    }
  };

  const handleDragLeave = (e: React.DragEvent, item: FileSystemItem) => {
    if (dragOverItem?.name === item.name) {
      setDragOverItem(null);
    }
  };

  const handleDrop = (e: React.DragEvent, targetItem: FileSystemItem) => {
    e.preventDefault();
    if (isValidDropTarget(targetItem)) {
      const targetFolderPath = currentPath === "/" ? `/${targetItem.name}` : `${currentPath}/${targetItem.name}`;
      moveItems(draggedItems, draggedSourcePath, targetFolderPath);
    }
    handleDragEnd();
  };

  const handleSidebarDragOver = (e: React.DragEvent, targetPath: string) => {
    if (draggedSourcePath === targetPath) return;

    let isValid = true;
    for (const draggedItem of draggedItems) {
      if (draggedItem.type === "directory") {
        const sourceFolderPath = draggedSourcePath === "/" ? `/${draggedItem.name}` : `${draggedSourcePath}/${draggedItem.name}`;
        if (targetPath === sourceFolderPath || targetPath.startsWith(sourceFolderPath + "/")) {
          isValid = false;
          break;
        }
      }
    }

    if (isValid) {
      e.preventDefault();
      if (dragOverSidebarPath !== targetPath) {
        setDragOverSidebarPath(targetPath);
      }
    }
  };

  const handleSidebarDrop = (e: React.DragEvent, targetPath: string) => {
    e.preventDefault();
    moveItems(draggedItems, draggedSourcePath, targetPath);
    handleDragEnd();
  };

  const handleCopy = () => {
    if (selectedItems.length === 0) return;
    setClipboard({
      items: selectedItems,
      sourcePath: currentPath,
      action: "copy",
    });
  };

  const handleCut = () => {
    if (selectedItems.length === 0) return;
    setClipboard({
      items: selectedItems,
      sourcePath: currentPath,
      action: "cut",
    });
  };

  const handlePaste = () => {
    if (!clipboard || clipboard.items.length === 0) return;

    const { items, sourcePath, action } = clipboard;
    const newFs = { ...fileSystem };
    const finalSelectedItems: FileSystemItem[] = [];

    for (const item of items) {
      const isFolder = item.type === "directory";

      // 1. Prevent pasting a directory in itself or its subtree
      if (isFolder) {
        const sourceFolderPath = sourcePath === "/" ? `/${item.name}` : `${sourcePath}/${item.name}`;
        if (currentPath === sourceFolderPath || currentPath.startsWith(sourceFolderPath + "/")) {
          setErrorMessage(`You cannot paste folder '${item.name}' inside itself or inside any of its subfolders.`);
          continue;
        }
      }

      // 2. Cut-pasting onto the same directory is a no-op
      if (action === "cut" && sourcePath === currentPath) {
        continue;
      }

      const targetItems = newFs[currentPath]?.items || [];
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

      const newItem: FileSystemItem = {
        ...item,
        name: targetName,
      };

      // 3. Insert pasted item entry in directory list
      newFs[currentPath] = {
        items: [...(newFs[currentPath]?.items || []), newItem],
      };

      finalSelectedItems.push(newItem);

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
      }
    }

    if (action === "cut") {
      setClipboard(null);
    }

    setFileSystem(newFs);
    setSelectedItems(finalSelectedItems);
    if (finalSelectedItems.length > 0) {
      setSelectedItem(finalSelectedItems[finalSelectedItems.length - 1]);
    } else {
      setSelectedItem(null);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isEditing = document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA";
      if (isEditing) return;

      if (contextMenu) {
        const options = getContextMenuOptions();
        
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setFocusedOptionIndex((prev) => {
            let next = prev + 1;
            if (next >= options.length) next = 0;
            // Skip disabled options if possible
            while (options[next]?.disabled && next !== prev) {
              next = (next + 1) % options.length;
            }
            return next;
          });
          return;
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setFocusedOptionIndex((prev) => {
            let next = prev - 1;
            if (next < 0) next = options.length - 1;
            if (prev === -1) next = options.length - 1; // start from bottom
            // Skip disabled options if possible
            while (options[next]?.disabled && next !== prev) {
              next = (next - 1 + options.length) % options.length;
            }
            return next;
          });
          return;
        } else if (e.key === "Enter") {
          e.preventDefault();
          if (focusedOptionIndex >= 0 && focusedOptionIndex < options.length) {
            const opt = options[focusedOptionIndex];
            if (!opt.disabled) {
              opt.action();
              setContextMenu(null);
            }
          }
          return;
        } else if (e.key === "Escape") {
          e.preventDefault();
          setContextMenu(null);
          return;
        }
      }

      if (e.ctrlKey || e.metaKey) {
        const key = e.key.toLowerCase();
        if (key === "c") {
          if (selectedItems.length > 0) {
            e.preventDefault();
            handleCopy();
          }
        } else if (key === "x") {
          if (selectedItems.length > 0) {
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
        if (selectedItems.length > 0) {
          e.preventDefault();
          openDeleteConfirmation(selectedItems);
        }
      }
    };

    const handleGlobalClick = () => {
      setContextMenu(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("click", handleGlobalClick);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("click", handleGlobalClick);
    };
  }, [selectedItems, clipboard, currentPath, fileSystem, contextMenu, focusedOptionIndex]);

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
      className="ThunarApp-container flex flex-col h-full bg-slate-900 border-t border-slate-700/50 select-none relative"
      onContextMenu={(e) => handleContextMenu(e, null)}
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
            disabled={selectedItems.length === 0}
            title="Copy Selected Item (Ctrl+C)"
            className="p-1 px-2 hover:bg-indigo-950/40 disabled:opacity-30 text-xs rounded flex items-center gap-1 bg-slate-800/40 cursor-pointer disabled:cursor-not-allowed"
          >
            <Copy className="h-4 w-4 text-indigo-400" /> Copy
          </button>
          <button
            onClick={handleCut}
            disabled={selectedItems.length === 0}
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
            onClick={() => setShowHidden(!showHidden)}
            title={showHidden ? "Hide Dotfiles" : "Show Hidden Dotfiles"}
            className="p-1 px-2 hover:bg-slate-700/30 text-xs rounded flex items-center gap-1 bg-slate-800/40 cursor-pointer"
          >
            {showHidden ? <EyeOff className="h-4 w-4 text-slate-400" /> : <Eye className="h-4 w-4 text-slate-400" />} {showHidden ? "Hide" : "Show"} Hidden
          </button>
          <button
            onClick={() => selectedItems.length > 0 && openDeleteConfirmation(selectedItems)}
            disabled={selectedItems.length === 0}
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
              const isDragOver = dragOverSidebarPath === normalizedPath;
              return (
                <button
                  key={link.key}
                  onClick={() => handleSidebarClick(link.folder)}
                  onDragOver={(e) => handleSidebarDragOver(e, normalizedPath)}
                  onDragLeave={() => dragOverSidebarPath === normalizedPath && setDragOverSidebarPath(null)}
                  onDrop={(e) => handleSidebarDrop(e, normalizedPath)}
                  className={`w-full text-left p-2 rounded flex items-center gap-2 border border-transparent transition-all text-xs ${
                    isDragOver
                      ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400 font-semibold"
                      : isActive
                      ? "bg-sky-500/15 border-sky-500/25 text-sky-400 font-semibold shadow-sm"
                      : "hover:bg-slate-800/35 text-slate-400 hover:text-slate-200"
                  }`}
                  style={{
                    backgroundColor: isDragOver ? undefined : (isActive && isSolarized ? "#268bd2" : undefined),
                    color: isDragOver ? undefined : (isActive && isSolarized ? "#ffffff" : isSolarized ? "#586e75" : undefined),
                    borderColor: isDragOver ? undefined : undefined,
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
              if (selectedItems.length === 0) {
                return (
                  <div className="text-slate-550 text-[10px] p-2.5 text-center select-none bg-slate-950/25 border border-dashed border-slate-800/35 rounded-md">
                    <p className="font-sans font-semibold mb-1" style={{ color: isSolarized ? "#586e75" : undefined }}>No Selection</p>
                    <p className="text-[9px] opacity-65">Click any file or folder</p>
                  </div>
                );
              }

              if (selectedItems.length > 1) {
                const totalSize = selectedItems.reduce((acc, curr) => acc + (curr.size || curr.content?.length || 0), 0);
                const folderCount = selectedItems.filter(i => i.type === "directory").length;
                const fileCount = selectedItems.length - folderCount;
                return (
                  <div 
                    className="p-2 space-y-1.5 bg-slate-950/35 border border-slate-800/40 rounded-md flex flex-col"
                    style={{ borderColor: isSolarized ? "#d5cbb6" : undefined }}
                  >
                    <div 
                      className="flex items-center gap-1 font-bold text-sky-400 font-sans text-[11px]"
                      style={{ color: isSolarized ? "#268bd2" : undefined }}
                    >
                      <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{selectedItems.length} Items Selected</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono" style={{ color: isSolarized ? "#93a1a1" : undefined }}>
                      <div>Folders: {folderCount}</div>
                      <div>Files: {fileCount}</div>
                      <div>Total Size: {formatBytes(totalSize)}</div>
                    </div>
                  </div>
                );
              }

              const selectedItem = selectedItems[0];
              const { name, type, content, size } = selectedItem;
              const isFolder = type === "directory";
              const nameLower = name.toLowerCase();
              const isImage = nameLower.endsWith(".png") || nameLower.endsWith(".jpg") || nameLower.endsWith(".jpeg") || nameLower.endsWith(".gif");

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
                      <span className="italic text-slate-550 font-sans text-[9px]">(empty file)</span>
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
            {visibleItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-2">
                <Folder className="h-10 w-10 opacity-30 text-gray-400" />
                <span className="text-xs">Empty Folder</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                {visibleItems.map((item) => {
                  const isSelected = selectedItems.some((i) => i.name === item.name);
                  const isCut = clipboard && clipboard.action === "cut" && clipboard.sourcePath === currentPath && clipboard.items.some((i) => i.name === item.name);
                  const isItemDragOver = dragOverItem?.name === item.name;
                  const isCurrentlyDragged = draggedItems.some((i) => i.name === item.name) && draggedSourcePath === currentPath;
                  return (
                    <div
                      key={item.name}
                      draggable={!isCut}
                      onDragStart={(e) => handleDragStart(e, item)}
                      onDragEnd={handleDragEnd}
                      onDragOver={(e) => handleDragOver(e, item)}
                      onDragLeave={(e) => handleDragLeave(e, item)}
                      onDrop={(e) => handleDrop(e, item)}
                      onClick={(e) => {
                        if (isCut) return;
                        if (e.ctrlKey || e.metaKey) {
                          setSelectedItems((prev) => {
                            const exists = prev.some((i) => i.name === item.name);
                            let next;
                            if (exists) {
                              next = prev.filter((i) => i.name !== item.name);
                            } else {
                              next = [...prev, item];
                            }
                            setSelectedItem(next[next.length - 1] || null);
                            return next;
                          });
                        } else {
                          setSelectedItems([item]);
                          setSelectedItem(item);
                        }
                      }}
                      onDoubleClick={() => !isCut && handleItemDblClick(item)}
                      onContextMenu={(e) => !isCut && handleContextMenu(e, item)}
                      className={`flex flex-col items-center text-center p-3 rounded cursor-grab active:cursor-grabbing select-none transition-all group ${
                        isCut
                          ? "opacity-35 saturate-50 hover:opacity-50 cursor-not-allowed"
                          : isCurrentlyDragged
                          ? "opacity-30 scale-95 border-dashed border-sky-500/40"
                          : isItemDragOver
                          ? "bg-emerald-500/25 border border-emerald-500/50 text-emerald-400 scale-102 shadow-md"
                          : isSelected
                          ? "bg-sky-500/20 border border-sky-500/30 text-sky-400 shadow-sm"
                          : "hover:bg-slate-800/25 border border-transparent text-slate-300 hover:text-white"
                      }`}
                      style={{
                        backgroundColor: !isCut && !isCurrentlyDragged && !isItemDragOver && isSelected && isSolarized ? "#eee8d5" : undefined,
                        color: !isCut && !isCurrentlyDragged && !isItemDragOver && isSelected && isSolarized ? "#268bd2" : isSolarized ? "#586e75" : undefined,
                        borderColor: !isCut && !isCurrentlyDragged && !isItemDragOver && isSelected && isSolarized ? "#268bd2" : undefined,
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
                {clipboard.action === "cut" ? "Moving (Cut): " : "Copied: "}
                {clipboard.items.length === 1 ? clipboard.items[0].name : `${clipboard.items.length} items`}
              </span>
            ) : selectedItems.length > 1 ? (
              <span className="font-semibold text-sky-400/90" style={{ color: isSolarized ? "#268bd2" : undefined }}>
                Selected {selectedItems.length} items ({selectedItems.filter(i => i.type === "directory").length} folders, {selectedItems.filter(i => i.type !== "directory").length} files)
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

      {/* Custom Context Menu */}
      {contextMenu && (() => {
        const options = getContextMenuOptions();
        return (
          <div
            className="absolute z-50 bg-slate-900 border border-slate-700 rounded-lg shadow-xl py-1 text-slate-200 text-xs w-48 font-sans"
            style={{
              left: `${contextMenu.x}px`,
              top: `${contextMenu.y}px`,
              backgroundColor: isSolarized ? "#fdf6e3" : undefined,
              color: isSolarized ? "#586e75" : undefined,
              borderColor: isSolarized ? "#eee8d5" : undefined,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Context Menu Title */}
            <div className="px-3 py-1.5 font-bold uppercase text-[9px] text-slate-500 border-b border-slate-800" style={{ borderColor: isSolarized ? "#eee8d5" : undefined }}>
              {contextMenu.item 
                ? (selectedItems.length > 1 ? `${selectedItems.length} items` : contextMenu.item.name)
                : "Workplace"}
            </div>

            {options.map((option, idx) => {
              const isFocused = idx === focusedOptionIndex;
              const isOptionDisabled = option.disabled;
              
              return (
                <div key={option.label}>
                  {option.dividerBefore && (
                    <div 
                      className="border-t border-slate-800 my-1" 
                      style={{ borderColor: isSolarized ? "#eee8d5" : undefined }} 
                    />
                  )}
                  <button
                    onClick={() => {
                      if (!isOptionDisabled) {
                        option.action();
                        setContextMenu(null);
                      }
                    }}
                    onMouseEnter={() => !isOptionDisabled && setFocusedOptionIndex(idx)}
                    disabled={isOptionDisabled}
                    className={`w-full text-left px-3 py-1.5 text-xs flex items-center gap-2 transition-colors disabled:opacity-30 disabled:pointer-events-none ${
                      isFocused 
                        ? (option.className?.includes("text-rose") 
                            ? "bg-rose-500/20 text-rose-300 font-semibold" 
                            : "bg-sky-500/15 text-sky-400 font-semibold")
                        : (option.className || "text-slate-300 hover:text-white hover:bg-slate-800/40")
                    }`}
                    style={{
                      backgroundColor: isFocused ? (isSolarized ? "#eee8d5" : undefined) : undefined,
                      color: isFocused ? (isSolarized ? (option.className?.includes("text-rose") ? "#dc322f" : "#268bd2") : undefined) : (isSolarized ? (option.className?.includes("text-rose") ? "#dc322f" : "#586e75") : undefined),
                    }}
                  >
                    <span className={isFocused ? (option.className?.includes("text-rose") ? "text-rose-400" : "text-sky-400") : ""}>
                      {option.icon}
                    </span>
                    {option.label}
                  </button>
                </div>
              );
            })}
          </div>
        );
      })()}

      {/* Custom Delete Confirmation Modal */}
      {itemsToDelete.length > 0 && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs">
          <div 
            className="w-96 bg-slate-900 border border-slate-700/50 rounded-lg p-5 shadow-2xl relative font-sans text-slate-200"
            style={{
              backgroundColor: isSolarized ? "#fdf6e3" : undefined,
              color: isSolarized ? "#586e75" : undefined,
              borderColor: isSolarized ? "#eee8d5" : undefined,
            }}
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-rose-500/10 rounded-full text-rose-500 shrink-0">
                <Trash2 className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold text-sm">Delete Items</h3>
                <p className="text-xs text-slate-400 leading-relaxed" style={{ color: isSolarized ? "#93a1a1" : undefined }}>
                  {itemsToDelete.length === 1 ? (
                    <>Are you sure you want to permanently delete <span className="font-bold font-mono text-rose-400">{itemsToDelete[0].name}</span>? This action cannot be undone.</>
                  ) : (
                    <>Are you sure you want to permanently delete these <span className="font-bold font-mono text-rose-400">{itemsToDelete.length} items</span>? This action cannot be undone.</>
                  )}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => setItemsToDelete([])}
                className="px-3 py-1.5 bg-slate-800/60 hover:bg-slate-850/80 border border-slate-700/60 rounded text-xs px-4"
                style={{ backgroundColor: isSolarized ? "#eee8d5" : undefined, borderColor: isSolarized ? "#93a1a1" : undefined, color: isSolarized ? "#586e75" : undefined }}
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteItem}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-xs px-4 font-semibold"
              >
                Delete permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Details Modal */}
      {itemDetails && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs">
          <div 
            className="w-96 bg-slate-900 border border-slate-705/80 rounded-lg p-5 shadow-2xl relative font-sans text-slate-200"
            style={{
              backgroundColor: isSolarized ? "#fdf6e3" : undefined,
              color: isSolarized ? "#586e75" : undefined,
              borderColor: isSolarized ? "#d5cbb6" : undefined,
            }}
          >
            <div className="flex items-center gap-3 border-b pb-3 mb-4 border-slate-800/60" style={{ borderColor: isSolarized ? "#eee8d5" : undefined }}>
              {itemDetails.type === "directory" ? (
                <Folder className="h-6 w-6 text-amber-500 fill-amber-500/10" />
              ) : (
                <FileText className="h-6 w-6 text-sky-400" />
              )}
              <div>
                <h3 className="font-bold text-sm truncate max-w-64" title={itemDetails.name}>
                  Properties: {itemDetails.name}
                </h3>
                <p className="text-[10px] text-slate-500">vdesk virtual filesystem</p>
              </div>
            </div>
            
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 shrink-0">Name:</span>
                <span className="font-semibold text-slate-300 break-all select-all text-right" style={{ color: isSolarized ? "#586e75" : undefined }}>{itemDetails.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 shrink-0">Type:</span>
                <span className="text-slate-300 capitalize text-right" style={{ color: isSolarized ? "#586e75" : undefined }}>
                  {itemDetails.name.includes("items selected") ? "Selection Summary" : (itemDetails.type === "directory" ? "Directory (Folder)" : "Plain Text Document")}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 shrink-0">Location:</span>
                <span className="text-slate-300 font-mono text-[10px] select-all break-all text-right" style={{ color: isSolarized ? "#586e75" : undefined }}>{currentPath}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 shrink-0">Size:</span>
                <span className="text-slate-300 font-mono text-right" style={{ color: isSolarized ? "#586e75" : undefined }}>
                  {itemDetails.name.includes("items selected")
                    ? `${itemDetails.content} (Total: ${formatBytes(itemDetails.size || 0)})`
                    : (itemDetails.type === "directory" 
                        ? `${itemDetails.size ?? folderContent.items.length} items` 
                        : `${formatBytes(itemDetails.size || itemDetails.content?.length || 0)}`)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 shrink-0">Permissions:</span>
                <span className="text-slate-400 font-mono text-right">drwxr-xr-x (755)</span>
              </div>
            </div>

            <div className="flex justify-end mt-5">
              <button
                onClick={() => setItemDetails(null)}
                className="px-4 py-1.5 bg-sky-500 hover:bg-sky-600 text-white rounded text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Error Msg Banner */}
      {errorMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-rose-950/90 border border-rose-800 text-rose-200 text-xs px-4 py-2.5 rounded-lg shadow-2xl flex items-center gap-2 max-w-md animate-bounce">
          <span className="font-bold">⚠️ Error:</span>
          <span>{errorMessage}</span>
          <button 
            onClick={() => setErrorMessage(null)} 
            className="ml-3 hover:text-white shrink-0 font-bold p-0.5 text-rose-400 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

    </div>
  );
}
