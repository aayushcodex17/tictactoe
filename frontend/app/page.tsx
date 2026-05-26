"use client";

import { useEffect, useState, useCallback } from "react";

const API = "http://localhost:8000";

type Board = (string | null)[];

interface GameState {
  game_id: string;
  board: Board;
  current_player: string;
  winner: string | null;
  game_over: boolean;
  winning_combo: number[] | null;
}

export default function Home() {
  const [game, setGame] = useState<GameState | null>(null);
  const [loading, setLoading] = useState(false);

  const startGame = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`${API}/game/new`, { method: "POST" });
    const data = await res.json();
    setGame(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    startGame();
  }, [startGame]);

  const makeMove = async (position: number) => {
    if (!game || game.game_over || game.board[position]) return;
    const res = await fetch(`${API}/game/${game.game_id}/move`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ position }),
    });
    if (res.ok) setGame(await res.json());
  };

  const resetGame = async () => {
    if (!game) return;
    setLoading(true);
    const res = await fetch(`${API}/game/${game.game_id}/reset`, { method: "POST" });
    setGame(await res.json());
    setLoading(false);
  };

  const statusText = () => {
    if (!game) return "";
    if (game.winner === "draw") return "It's a draw!";
    if (game.winner) return `Player ${game.winner} wins!`;
    return `Player ${game.current_player}'s turn`;
  };

  const cellStyle = (index: number) => {
    const base =
      "w-24 h-24 text-5xl font-bold flex items-center justify-center rounded-2xl cursor-pointer transition-all duration-200 select-none border-0";
    const isWinning = game?.winning_combo?.includes(index);
    const val = game?.board[index];

    if (isWinning) return `${base} bg-yellow-300 shadow-lg scale-105`;
    if (val === "X") return `${base} bg-indigo-100 text-indigo-600`;
    if (val === "O") return `${base} bg-rose-100 text-rose-500`;
    return `${base} bg-white hover:bg-slate-100 shadow-sm`;
  };

  const statusStyle = () => {
    if (game?.winner === "draw") return "bg-slate-300 text-slate-700";
    if (game?.winner) return "bg-yellow-300 text-yellow-800";
    if (game?.current_player === "X") return "bg-indigo-100 text-indigo-700";
    return "bg-rose-100 text-rose-600";
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center justify-center gap-8 p-8">
      <div className="text-center">
        <h1 className="text-5xl font-extrabold text-slate-800 tracking-tight mb-1">
          Tic Tac Toe
        </h1>
        <p className="text-slate-500 text-sm">Python + Next.js</p>
      </div>

      <div className={`text-xl font-semibold px-6 py-2 rounded-full ${statusStyle()}`}>
        {loading ? "Loading..." : statusText()}
      </div>

      <div className="grid grid-cols-3 gap-3 p-4 bg-slate-300 rounded-3xl shadow-xl">
        {game?.board.map((cell, i) => (
          <button key={i} className={cellStyle(i)} onClick={() => makeMove(i)}>
            {cell}
          </button>
        ))}
      </div>

      <button
        onClick={resetGame}
        disabled={loading}
        className="mt-2 px-8 py-3 bg-slate-800 text-white font-semibold rounded-2xl hover:bg-slate-700 active:scale-95 transition-all disabled:opacity-50"
      >
        New Game
      </button>
    </main>
  );
}
