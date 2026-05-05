import React from "react";

export default function Controls({
  url,
  onChangeUrl,
  onConnect,
  onDisconnect,
  connected,
}) {
  return (
    <div className="bg-panel border border-white/5 rounded-2xl p-6 card-glow flex flex-col gap-4">
      <div>
        <p className="uppercase tracking-[0.2em] text-xs text-slate-400">
          Connection
        </p>
        <h3 className="text-lg font-semibold">Socket control</h3>
        <p className="text-slate-400 text-sm">
          Connect to the running Node server.
        </p>
      </div>
      <label className="flex flex-col gap-2 text-sm text-slate-200">
        <span>WebSocket URL</span>
        <input
          className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-accent"
          type="text"
          value={url}
          onChange={(e) => onChangeUrl(e.target.value)}
        />
      </label>
      <div className="flex flex-wrap gap-3">
        <button
          onClick={onConnect}
          className="px-4 py-3 rounded-xl bg-gradient-to-r from-accent to-mint text-surface font-semibold shadow-neon"
        >
          Connect
        </button>
        <button
          onClick={onDisconnect}
          className="px-4 py-3 rounded-xl border border-white/10 text-slate-200"
        >
          Disconnect
        </button>
      </div>
      <p className="text-sm text-slate-300">
        Status:{" "}
        <span className="font-semibold">
          {connected ? "Online" : "Offline"}
        </span>
      </p>
    </div>
  );
}
