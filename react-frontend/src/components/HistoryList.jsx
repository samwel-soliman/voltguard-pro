import React from "react";

export default function HistoryList({ items }) {
  return (
    <div className="bg-panel border border-white/5 rounded-2xl p-6 card-glow h-full flex flex-col">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="uppercase tracking-[0.2em] text-xs text-slate-400">
            Recent activity
          </p>
          <h3 className="text-lg font-semibold">Live events</h3>
        </div>
      </div>
      <ul
        className="flex flex-col gap-3 overflow-y-auto pr-1"
        style={{ maxHeight: 320 }}
      >
        {items.length === 0 && (
          <li className="text-slate-400 text-sm">Waiting for messages...</li>
        )}
        {items.map((item, idx) => (
          <li
            key={`${item.timestamp}-${idx}`}
            className="flex items-center justify-between border border-white/10 rounded-xl px-4 py-3 bg-white/5"
          >
            <div className="flex flex-col">
              <span className="font-semibold">{item.status}</span>
              <div className="text-xs text-slate-400 flex gap-2">
                <span>{item.value}</span>
                <span>{item.timestamp}</span>
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs border ${
                item.status === "ABUSE"
                  ? "border-red-400/60 text-red-200"
                  : item.status === "NORMAL"
                  ? "border-emerald-400/60 text-emerald-200"
                  : "border-slate-400/40 text-slate-200"
              }`}
            >
              {item.status}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
