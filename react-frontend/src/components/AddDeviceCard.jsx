import React, { useState } from "react";

export default function AddDeviceCard({ onAdd }) {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [url, setUrl] = useState("http://localhost:3000");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !location.trim() || !url.trim()) {
      return;
    }
    onAdd({ name, location, url });
    setName("");
    setLocation("");
    setUrl("http://localhost:3000");
  };

  return (
    <div className="bg-panel border border-white/5 rounded-2xl p-6 card-glow">
      <p className="uppercase tracking-[0.2em] text-xs text-slate-400 mb-4">
        Add Device
      </p>
      <form className="space-y-3" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-2 text-sm text-slate-200">
          <span>Device Name</span>
          <input
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Main Office"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm text-slate-200">
          <span>Location</span>
          <input
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., Building A"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm text-slate-200">
          <span>WebSocket URL</span>
          <input
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent"
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="http://localhost:3000"
          />
        </label>
        <button
          type="submit"
          className="w-full px-4 py-2 rounded-lg bg-gradient-to-r from-accent to-mint text-surface font-semibold"
        >
          Add Device
        </button>
      </form>
    </div>
  );
}
