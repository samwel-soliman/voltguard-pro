import React, { useState, useEffect, useRef } from "react";
import LoginCard from "./components/LoginCard.jsx";
import DashboardHeader from "./components/DashboardHeader.jsx";
import DeviceMonitor from "./components/DeviceMonitor.jsx";
import { DEMO_USERS } from "./demoUsers";
import { io } from "socket.io-client";

const PRESET_DEVICES = [
  { id: "device1", name: "AC", location: "Main Floor", url: "http://localhost:3000" },
  { id: "device2", name: "TV", location: "Ground Floor", url: "http://localhost:3000" },
  { id: "device3", name: "Fridge", location: "Upstairs", url: "http://localhost:3000" },
];

export default function App() {
  const [user, setUser] = useState(null);
  const [devicesData, setDevicesData] = useState({});
  const [message, setMessage] = useState("");
  
  // --- ADVANCED ANALYTICS STATE ---
  const [timers, setTimers] = useState({}); 
  const [analytics, setAnalytics] = useState({}); // Stores { deviceId: { peakValue: 0, abuseCount: 0 } }
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user) return;

    socketRef.current = io("http://localhost:3000");

    socketRef.current.on("update", (data) => {
      const val = Number(data.value);
      setDevicesData(prev => ({ ...prev, [data.id]: data }));

      // 1. UPDATE PEAK LOAD & FREQUENCY
      setAnalytics(prev => {
        const deviceStats = prev[data.id] || { peakValue: 0, abuseCount: 0 };
        const isNewAbuse = data.status === "ABUSE" && (devicesData[data.id]?.status !== "ABUSE");

        return {
          ...prev,
          [data.id]: {
            // Memory for the highest spike ever recorded
            peakValue: Math.max(deviceStats.peakValue, val),
            // Increment frequency counter only on the START of an abuse event
            abuseCount: isNewAbuse ? deviceStats.abuseCount + 1 : deviceStats.abuseCount
          }
        };
      });

      // 2. RUN DURATION TIMER LOGIC
      setTimers(prevTimers => {
        const currentTimer = prevTimers[data.id] || { startTime: null, duration: 0, lastDuration: 0 };
        const newTimers = { ...prevTimers };

        if (data.status === "ABUSE") {
          if (!currentTimer.startTime) {
            newTimers[data.id] = { ...currentTimer, startTime: Date.now(), duration: 0 };
          } else {
            const liveSecs = Math.round((Date.now() - currentTimer.startTime) / 1000);
            newTimers[data.id] = { ...currentTimer, duration: liveSecs };
          }
        } else if (data.status === "NORMAL" && currentTimer.startTime) {
          const finalDuration = Math.round((Date.now() - currentTimer.startTime) / 1000);
          newTimers[data.id] = { startTime: null, duration: 0, lastDuration: finalDuration };
        }
        return newTimers;
      });
    });

    return () => socketRef.current?.disconnect();
  }, [user, devicesData]);

  const handleLogin = (email, password) => {
    const found = DEMO_USERS.find(u => u.email.toLowerCase() === String(email).toLowerCase() && u.password === password);
    if (!found) { setMessage("Invalid credentials."); return; }
    setUser(found);
  };

  return (
    <div className="relative min-h-screen bg-surface text-slate-100">
      <div className="bg-grid opacity-20" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        
        <header className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-full border border-blue-500/30 bg-blue-500/10 font-bold text-blue-400">
            ⚡ VG VoltGuard Pro
          </div>
          <span className="text-slate-400 text-sm">Realtime Diagnostic System</span>
        </header>

        {!user ? (
          <main className="grid md:grid-cols-2 gap-6 items-start">
            {/* Original Text Design */}
            <section className="bg-panel border border-white/5 rounded-2xl p-6 card-glow">
              <p className="uppercase tracking-[0.2em] text-xs text-slate-400">Smart Energy Monitoring</p>
              <h1 className="text-3xl font-semibold mt-2">Monitor multiple devices at once.</h1>
              <p className="text-slate-300 mt-2">
                Enhanced with <strong>Peak Spike Memory</strong> and <strong>Abuse Frequency Tracking</strong> to identify faulty appliances.
              </p>
              <div className="flex flex-wrap gap-2 mt-4 text-sm">
                <span className="px-4 py-2 rounded-xl border border-blue-500/30 bg-blue-500/10 text-sm text-blue-400 font-medium">
    ⏱️ High-Precision Temporal Logging
  </span>
  <span className="px-4 py-2 rounded-xl border border-yellow-500/30 bg-yellow-500/10 text-sm text-yellow-400 font-medium">
    📈 Maximum Surge Capture
  </span>
  <span className="px-4 py-2 rounded-xl border border-purple-500/30 bg-purple-500/10 text-sm text-purple-400 font-medium">
    🛡️ Cumulative Fault Analytics
  </span>

                
              </div>
            </section>
            <LoginCard onLogin={handleLogin} onFillDemo={() => {}} message={message} />
          </main>
        ) : (
          <main className="space-y-6">
            <DashboardHeader user={user} connected={true} onLogout={() => setUser(null)} deviceCount={3} />

            <div className="grid gap-6 lg:grid-cols-3">
              {PRESET_DEVICES.map((device) => {
                const liveData = devicesData[device.id] || { value: 0, status: "CONNECTING..." };
                const timeData = timers[device.id] || { duration: 0, lastDuration: 0 };
                const stats = analytics[device.id] || { peakValue: 0, abuseCount: 0 };

                return (
                  <div key={device.id} className="space-y-4">
                    <DeviceMonitor device={{ ...device, ...liveData }} />
                    
                    {/* ENHANCED ANALYTICS OVERLAY */}
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10 grid grid-cols-2 gap-y-3 gap-x-4">
                      <div className="col-span-1">
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tight">Live Duration</p>
                        <p className={`font-mono text-sm ${timeData.duration > 0 ? 'text-red-500 animate-pulse' : 'text-slate-400'}`}>
                          {timeData.duration}s
                        </p>
                      </div>
                      <div className="col-span-1 border-l border-white/5 pl-4">
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tight">Peak Load Spike</p>
                        <p className="font-mono text-sm text-yellow-500">{stats.peakValue}</p>
                      </div>
                      <div className="col-span-1 border-t border-white/5 pt-2">
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tight">Last Event</p>
                        <p className="font-mono text-sm text-blue-400">{timeData.lastDuration}s</p>
                      </div>
                      <div className="col-span-1 border-t border-l border-white/5 pt-2 pl-4">
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tight">Abuse Count</p>
                        <p className="font-mono text-sm text-purple-400">{stats.abuseCount} Events</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </main>
        )}
      </div>
    </div>
  );
}