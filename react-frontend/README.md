# VoltGuard React Frontend

React + Vite + Tailwind + Chart.js dashboard for live energy monitoring with Socket.IO.

## Setup

1. Install deps

```sh
cd react-frontend
npm install
```

2. Run dev server (default http://localhost:5173)

```sh
npm run dev
```

3. Build for production

```sh
npm run build
npm run preview
```

## Using it

- Backend: run your existing Node server (`webApp/src/server.ts`) that exposes Socket.IO on `http://localhost:3000`.
- In the UI, log in with a demo account, then click Connect (URL defaults to `http://localhost:3000`).
- Incoming events should look like `{ value: <number>, status: "NORMAL" | "ABUSE" }` (works with `adc` instead of `value` too).
- The dashboard shows status card, live history, and a realtime line chart.

## Demo accounts

- alex@demo.test / volt1234
- fatima@demo.test / solar567
- li@demo.test / grid890
