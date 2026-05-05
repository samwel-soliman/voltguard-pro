import React, { useState, useRef, useEffect } from "react";
import { io } from "socket.io-client";
import LiveChart from "./LiveChart.jsx";

export default function DeviceMonitor({ device, onRemove }) {
  const [socketUrl, setSocketUrl] = useState(device.url);
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState("OFFLINE");
  const [value, setValue] = useState(0);
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const socketRef = useRef(null);

  const disconnectSocket = () => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setConnected(false);
  };

  const connectSocket = () => {
    disconnectSocket();
    const sock = io(socketUrl, { autoConnect: false });
    socketRef.current = sock;

    sock.on("connect", () => {
      console.log(`[${device.name}] Socket connected!`);
      setConnected(true);
      setMessage("Connected");
    });

    sock.on("disconnect", () => {
      console.log(`[${device.name}] Socket disconnected!`);
      setConnected(false);
      setStatus("OFFLINE");
    });

    sock.on("connect_error", (err) => {
      console.error(`[${device.name}] Connection error:`, err);
      setMessage(`Error: ${err.message}`);
    });

    sock.on("update", (payload) => {
      if (payload?.id && payload.id !== device.id) return;
      console.log(`[${device.name}] Update received:`, payload);
      const nextVal = Number(payload?.value ?? payload?.adc ?? 0);
      const nextStatus = (payload?.status || "NORMAL").toUpperCase();
      setValue(nextVal);
      setStatus(nextStatus);
      setHistory((prev) => {
        const next = [
          {
            value: nextVal,
            status: nextStatus,
            timestamp: new Date().toLocaleTimeString(),
          },
          ...prev,
        ];
        return next.slice(0, 40);
      });
    });

    console.log(`[${device.name}] Connecting to:`, socketUrl);
    sock.connect();
  };

  useEffect(() => {
    // Auto-connect on mount for a seamless dashboard
    connectSocket();
    return () => disconnectSocket();
  }, []);

  const chartItems = history.slice(0, 15);
  const statusColor =
    status === "ABUSE"
      ? "from-red-500 to-red-600"
      : status === "NORMAL"
      ? "from-emerald-500 to-emerald-600"
      : "from-slate-600 to-slate-700";

  return (
    <div
      className={`rounded-2xl overflow-hidden card-glow border transition-all ${
        status === "ABUSE"
          ? "border-red-400/50 bg-red-500/5"
          : status === "NORMAL"
          ? "border-emerald-400/30 bg-emerald-500/3"
          : "border-white/5 bg-panel"
      }`}
    >
      {/* Header with Status */}
      <div className={`bg-gradient-to-r ${statusColor} p-4 text-white`}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-bold">{device.name}</h3>
            <p className="text-sm opacity-90">{device.location}</p>
          </div>
          <div className="flex gap-2 items-center">
            <div
              className={`px-2 py-1 rounded-full text-xs font-semibold ${
                connected
                  ? "bg-white/20 border border-white/50"
                  : "bg-white/10 border border-white/30"
              }`}
            >
              {connected ? "● Online" : "● Offline"}
            </div>
            <button
              onClick={() => onRemove(device.id)}
              className="px-2 py-1 rounded text-xs bg-white/20 hover:bg-white/30"
            >
              ✕
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-5 bg-panel space-y-4">
        {/* Abuse Alert */}
        {status === "ABUSE" && (
          <div className="bg-red-500/20 border border-red-400/60 rounded-lg px-3 py-2 flex items-center gap-2">
            <span className="text-2xl">⚠</span>
            <div className="flex-1">
              <p className="text-xs uppercase font-bold text-red-200">
                Abuse Alert
              </p>
              <p className="text-sm text-red-100">Usage spike detected!</p>
            </div>
          </div>
        )}

        {/* Value Display */}
        <div className="flex items-end gap-4 bg-white/5 rounded-lg p-4 border border-white/10">
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-400 mb-1">
              Current Usage
            </p>
            <p className="text-4xl font-bold text-accent">{value}</p>
          </div>
          <div className="flex-1 text-right">
            <p className="text-xs uppercase tracking-widest text-slate-400 mb-1">
              Status
            </p>
            <p
              className={`text-lg font-semibold ${
                status === "ABUSE"
                  ? "text-red-300"
                  : status === "NORMAL"
                  ? "text-emerald-300"
                  : "text-slate-300"
              }`}
            >
              {status}
            </p>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-white/3 rounded-lg p-3 border border-white/10">
          <p className="text-xs uppercase tracking-widest text-slate-400 mb-2">
            Realtime Usage
          </p>
          <LiveChart items={chartItems} />
        </div>

        {/* Recent Events */}
        {history.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-widest text-slate-400">
              Last 5 Events
            </p>
            <div className="space-y-1">
              {history.slice(0, 5).map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-xs bg-white/5 rounded px-2 py-1 border border-white/10"
                >
                  <span>{item.timestamp}</span>
                  <span
                    className={`font-semibold ${
                      item.status === "ABUSE"
                        ? "text-red-300"
                        : item.status === "NORMAL"
                        ? "text-emerald-300"
                        : "text-slate-300"
                    }`}
                  >
                    {item.value} • {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Connection Toggle */}
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="w-full text-xs uppercase tracking-widest text-slate-300 hover:text-accent transition p-2 border border-white/10 rounded"
        >
          {showSettings ? "Hide Settings" : "Show Settings"}
        </button>

        {/* Settings Panel */}
        {showSettings && (
          <div className="space-y-3 bg-white/3 p-3 rounded-lg border border-white/10">
            <label className="flex flex-col gap-2 text-xs">
              <span className="text-slate-300">WebSocket URL</span>
              <input
                className="bg-white/5 border border-white/10 rounded px-2 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-accent text-slate-200"
                type="text"
                value={socketUrl}
                onChange={(e) => setSocketUrl(e.target.value)}
              />
            </label>
            <div className="flex gap-2">
              <button
                onClick={connectSocket}
                className="flex-1 px-3 py-2 rounded text-xs bg-gradient-to-r from-accent to-mint text-surface font-semibold"
              >
                {connected ? "Reconnect" : "Connect"}
              </button>
              <button
                onClick={disconnectSocket}
                className="flex-1 px-3 py-2 rounded text-xs border border-white/10 text-slate-200"
              >
                Disconnect
              </button>
            </div>
            {message && (
              <p className="text-xs text-slate-300 text-center">{message}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
