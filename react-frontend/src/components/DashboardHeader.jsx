import React from "react";

export default function DashboardHeader({ user, connected, onLogout }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="uppercase tracking-[0.2em] text-xs text-slate-400">
          Now watching
        </p>
        <h2 className="text-2xl font-semibold">{user?.name || "Home"}</h2>
        <p className="text-slate-400 text-sm">{user?.home || ""}</p>
      </div>
      <div className="flex items-center gap-3">
        <div
          className={`px-3 py-2 rounded-full border text-sm ${
            connected
              ? "border-emerald-400/60 text-emerald-200"
              : "border-red-400/60 text-red-200"
          }`}
        >
          ● {connected ? "Online" : "Offline"}
        </div>
        <button
          onClick={onLogout}
          className="px-4 py-3 rounded-xl border border-white/10 text-slate-200"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
