import React, { useState, useEffect, useCallback } from "react";
import { Sparkles, RefreshCw, Flag, Timer, ShieldAlert } from "lucide-react";
import { VdeskTheme } from "../types";

interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  neighborMines: number;
}

interface MinesweeperAppProps {
  theme: VdeskTheme;
}

export default function MinesweeperApp({ theme }: MinesweeperAppProps) {
  const [gridSize, setGridSize] = useState<{ rows: number; cols: number; mines: number }>({
    rows: 9,
    cols: 9,
    mines: 10,
  });

  const [grid, setGrid] = useState<Cell[][]>([]);
  const [gameState, setGameState] = useState<"IDLE" | "PLAYING" | "WON" | "LOST">("IDLE");
  const [minesLeft, setMinesLeft] = useState(10);
  const [time, setTime] = useState(0);

  // Initialize board
  const initializeBoard = useCallback(() => {
    const { rows, cols, mines } = gridSize;
    const initialGrid: Cell[][] = Array(rows)
      .fill(null)
      .map((_, r) =>
        Array(cols)
          .fill(null)
          .map((_, c) => ({
            row: r,
            col: c,
            isMine: false,
            isRevealed: false,
            isFlagged: false,
            neighborMines: 0,
          }))
      );

    // Place mines randomly
    let minesPlaced = 0;
    while (minesPlaced < mines) {
      const randomRow = Math.floor(Math.random() * rows);
      const randomCol = Math.floor(Math.random() * cols);

      if (!initialGrid[randomRow][randomCol].isMine) {
        initialGrid[randomRow][randomCol].isMine = true;
        minesPlaced++;
      }
    }

    // Calculate neighbors
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!initialGrid[r][c].isMine) {
          let count = 0;
          // check 8 directions
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                if (initialGrid[nr][nc].isMine) {
                  count++;
                }
              }
            }
          }
          initialGrid[r][c].neighborMines = count;
        }
      }
    }

    setGrid(initialGrid);
    setGameState("IDLE");
    setMinesLeft(mines);
    setTime(0);
  }, [gridSize]);

  useEffect(() => {
    initializeBoard();
  }, [initializeBoard]);

  // Timer loop
  useEffect(() => {
    let timerInterval: any = null;
    if (gameState === "PLAYING") {
      timerInterval = setInterval(() => {
        setTime((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerInterval) {
        clearInterval(timerInterval);
      }
    };
  }, [gameState]);

  // Expand empty cell borders recursively (DFS)
  const revealEmptyCells = (currentGrid: Cell[][], r: number, c: number) => {
    const { rows, cols } = gridSize;
    const stack: [number, number][] = [[r, c]];

    while (stack.length > 0) {
      const [cr, cc] = stack.pop()!;
      const cell = currentGrid[cr][cc];

      if (cell.isRevealed || cell.isFlagged) {
        continue;
      }
      cell.isRevealed = true;

      // If neighbor count is zero, explore other adjacent cells
      if (cell.neighborMines === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
              if (!currentGrid[nr][nc].isRevealed && !currentGrid[nr][nc].isMine) {
                stack.push([nr, nc]);
              }
            }
          }
        }
      }
    }
  };

  const handleCellLeftClick = (r: number, c: number) => {
    if (gameState === "WON" || gameState === "LOST") {
      return;
    }

    let activeState = gameState;
    if (activeState === "IDLE") {
      activeState = "PLAYING";
      setGameState("PLAYING");
    }

    const nextGrid = [...grid.map((row) => [...row])];
    const cell = nextGrid[r][c];

    if (cell.isFlagged || cell.isRevealed) {
      return;
    }

    // Hit mine
    if (cell.isMine) {
      // reveal all mines
      nextGrid.forEach((row) =>
        row.forEach((item) => {
          if (item.isMine) {
            item.isRevealed = true;
          }
        })
      );
      setGrid(nextGrid);
      setGameState("LOST");
      return;
    }

    if (cell.neighborMines === 0) {
      revealEmptyCells(nextGrid, r, c);
    } else {
      cell.isRevealed = true;
    }

    // Check Victory
    let allNonMinesRevealed = true;
    nextGrid.forEach((row) =>
      row.forEach((item) => {
        if (!item.isMine && !item.isRevealed) {
          allNonMinesRevealed = false;
        }
      })
    );

    setGrid(nextGrid);

    if (allNonMinesRevealed) {
      setGameState("WON");
    }
  };

  const handleCellRightClick = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (gameState === "WON" || gameState === "LOST") {
      return;
    }

    const nextGrid = [...grid.map((row) => [...row])];
    const cell = nextGrid[r][c];

    if (cell.isRevealed) {
      return;
    }

    const nextFlagged = !cell.isFlagged;
    cell.isFlagged = nextFlagged;
    setMinesLeft((prev) => (nextFlagged ? prev - 1 : prev + 1));
    setGrid(nextGrid);
  };

  const getSmileyFace = () => {
    switch (gameState) {
      case "WON":
        return "😎 Win!";
      case "LOST":
        return "💥 Dead";
      case "PLAYING":
        return "😮 Hmm..";
      default:
        return "🙂 Start";
    }
  };

  const handleDifficultyChange = (rows: number, cols: number, mines: number) => {
    setGridSize({ rows, cols, mines });
  };

  const scoreNumbersColor = (num: number) => {
    const list = [
      "text-transparent",
      "text-blue-500 font-bold",
      "text-emerald-500 font-bold",
      "text-rose-500 font-bold",
      "text-violet-500 font-bold",
      "text-amber-600 font-bold",
      "text-teal-400 font-bold",
      "text-red-700 font-bold",
      "text-stone-800 font-bold",
    ];
    return list[num] || "text-gray-400";
  };

  const isSolarized = theme === "solarized-light";

  return (
    <div
      className="flex flex-col h-full bg-[#1b2234] text-slate-200 select-none items-center justify-center p-3 font-mono"
      style={{
        backgroundColor: isSolarized ? "#fdf6e3" : undefined,
        color: isSolarized ? "#586e75" : undefined,
      }}
    >
      {/* Game Difficulty Toggles */}
      <div className="flex gap-2 mb-4 shrink-0 text-xs">
        <button
          onClick={() => handleDifficultyChange(9, 9, 10)}
          className={`px-3 py-1.5 rounded transition-all font-semibold ${
            gridSize.rows === 9
              ? "bg-sky-500 text-white"
              : "bg-slate-800/80 hover:bg-slate-800 text-slate-400"
          }`}
        >
          Beginner (9x9)
        </button>
        <button
          onClick={() => handleDifficultyChange(13, 11, 22)}
          className={`px-3 py-1.5 rounded transition-all font-semibold ${
            gridSize.rows === 13
              ? "bg-sky-500 text-white"
              : "bg-slate-800/80 hover:bg-slate-800 text-slate-400"
          }`}
        >
          Intermediate (13x11)
        </button>
      </div>

      {/* Control board info bar */}
      <div className="bg-slate-950/40 border border-slate-800/80 p-3 rounded-t-lg flex items-center justify-between w-full max-w-[340px] shrink-0">
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded">
          <Flag className="h-3.5 w-3.5 text-rose-500 shrink-0" />
          <span className="text-xs font-bold text-rose-500">{String(minesLeft).padStart(2, "0")}</span>
        </div>

        <button
          onClick={initializeBoard}
          className="px-4 py-1 bg-slate-800 hover:bg-slate-700 active:bg-slate-600 border border-slate-700/60 rounded text-xs font-bold flex items-center gap-1"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {getSmileyFace()}
        </button>

        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded">
          <Timer className="h-3.5 w-3.5 text-yellow-500 shrink-0" />
          <span className="text-xs font-bold text-yellow-500">{String(time).padStart(3, "0")}</span>
        </div>
      </div>

      {/* Grid container container panel */}
      <div className="bg-slate-950 p-4 border border-t-0 border-slate-800 rounded-b-lg flex justify-center items-center overflow-auto max-w-full">
        <div
          className="grid gap-[1px]"
          style={{
            gridTemplateColumns: `repeat(${gridSize.cols}, minmax(0, 1fr))`,
          }}
        >
          {grid.map((row, rIdx) =>
            row.map((cell, cIdx) => {
              const isCellRevealed = cell.isRevealed;
              const isCellFlagged = cell.isFlagged;

              return (
                <button
                  key={`${rIdx}-${cIdx}`}
                  onClick={() => handleCellLeftClick(rIdx, cIdx)}
                  onContextMenu={(e) => handleCellRightClick(e, rIdx, cIdx)}
                  className={`w-7 h-7 flex items-center justify-center font-bold text-xs select-none focus:outline-none outline-none border transition-all ${
                    isCellRevealed
                      ? "bg-slate-800 border-slate-750/30 text-slate-100"
                      : "bg-gradient-to-b from-slate-700 to-slate-850 hover:to-slate-750 active:from-slate-800 cursor-pointer border-slate-600/50 hover:shadow-inner"
                  }`}
                  style={{
                    backgroundColor: isCellRevealed && isSolarized ? "#eee8d5" : undefined,
                    color: isSolarized && !isCellRevealed ? "#586e75" : undefined,
                  }}
                >
                  {isCellRevealed ? (
                    cell.isMine ? (
                      "💣"
                    ) : (
                      <span className={scoreNumbersColor(cell.neighborMines)}>
                        {cell.neighborMines > 0 ? cell.neighborMines : ""}
                      </span>
                    )
                  ) : isCellFlagged ? (
                    "🚩"
                  ) : (
                    ""
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Guide text */}
      <div className="text-[10px] text-gray-500 mt-4 text-center leading-4">
        <div>💡 Left-Click: Reveal Cell</div>
        <div>💡 Right-Click: Toggle Flag (🚩)</div>
      </div>
    </div>
  );
}
