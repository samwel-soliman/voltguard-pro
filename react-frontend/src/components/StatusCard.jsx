import React from "react";

export default function StatusCard({ status, value }) {
  const normalized = (status || "OFFLINE").toUpperCase();
  const tone =
    normalized === "ABUSE"
      ? "bg-red-500/20 border-red-400/50"
      : normalized === "NORMAL"
      ? "bg-emerald-500/15 border-emerald-400/50"
      : "bg-white/5 border-white/10";

  const label =
    normalized === "ABUSE"
      ? "Abuse detected"
      : normalized === "NORMAL"
      ? "Usage normal"
      : "Waiting for data";

  return (
    <div className={`rounded-2xl p-6 border card-glow ${tone}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="uppercase tracking-[0.2em] text-xs text-slate-300">
            Status
          </p>
          <h3 className="text-xl font-semibold">{label}</h3>
          <p className="text-slate-400 text-sm">WebSocket feed updates live.</p>
        </div>
        <span className="px-3 py-1 rounded-full border border-white/15 text-sm">
          {normalized}
        </span>
      </div>
      <div className="mt-6">
        <p className="text-5xl font-bold">{value}</p>
        <p className="text-slate-400 text-sm">ADC reading</p>
      </div>
    </div>
  );
}
