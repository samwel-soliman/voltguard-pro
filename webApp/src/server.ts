import express from "express";
import { SerialPort } from "serialport";
import { ReadlineParser } from "@serialport/parser-readline";
import { createServer } from "http";
import { Server } from "socket.io";
import path from "path";

const app = express();
const httpServer = createServer(app);

// Updated CORS to allow your React app (port 5173) to connect
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173", 
    methods: ["GET", "POST"],
  },
});

const BAUD_RATE: number = 9600;
const SERVER_PORT: number = 3000;

// --- WINDOWS SPECIFIC CONFIGURATION ---
// Replaced Linux paths with your com0com COM ports
const DEVICES = [
  {
    id: "device1",
    name: "AC",
    path: "COM11", 
  },
  {
    id: "device2",
    name: "TV",
    path: "COM21",
  },
  {
    id: "device3",
    name: "Fridge",
    path: "COM31",
  },
];

// Serve the Dashboard (Fallback for non-React index)
app.get("/", (_, res) => {
  res.sendFile(path.join(__dirname, "./index.html"));
});

// Initialize each device connection
DEVICES.forEach((dev) => {
  console.log(`🔍 Attempting to open ${dev.id} on ${dev.path}...`);

  const sPort = new SerialPort({
    path: dev.path,
    baudRate: BAUD_RATE,
    autoOpen: false,
  });

  // Use '\n' to match your AVR code's newline character
  const parser = sPort.pipe(new ReadlineParser({ delimiter: "\n" }));

  sPort.open((err) => {
    if (err) {
      console.log(`❌ Error: Could not open ${dev.id} on ${dev.path}:`, err.message);
    } else {
      console.log(`✅ ${dev.id} connected successfully on ${dev.path}`);
    }
  });

  sPort.on("error", (err) => {
    console.error(`❌ Serial Port Error on ${dev.id}:`, err.message);
  });

  parser.on("data", (data: string) => {
    const cleanData = data.trim();
    console.log(`📩 [${dev.name}] Received: "${cleanData}"`);

    // Parse the data format: Data,<value>,<status>
    const parts = cleanData.split(",");

    if (parts.length === 3 && parts[0] === "Data") {
      const payload = {
        id: dev.id,
        name: dev.name,
        value: parts[1],
        status: parts[2],
      };
      console.log(`📤 [${dev.name}] Emitting:`, payload);
      io.emit("update", payload); // This sends data to React
    } else {
      console.log(`⚠️  [${dev.name}] Unexpected format: "${cleanData}"`);
    }
  });

  sPort.on("open", () => {
    console.log(`🔓 Port ${dev.path} is now open and ready`);
  });
});

io.on("connection", (socket) => {
  console.log("🌐 Client connected to dashboard");
  socket.on("disconnect", () => {
    console.log("🔌 Client disconnected");
  });
});

httpServer.listen(SERVER_PORT, () => {
  console.log(`🚀 Backend Server running: http://localhost:${SERVER_PORT}`);
  console.log(`📡 Listening for Proteus data on COM11, COM21, COM31...`);
});