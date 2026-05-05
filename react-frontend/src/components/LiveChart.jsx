import React, { useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export default function LiveChart({ items }) {
  const chartData = useMemo(() => {
    const labels = items.map((i) => i.timestamp).reverse();
    const values = items.map((i) => Number(i.value || 0)).reverse();
    return {
      labels,
      datasets: [
        {
          label: "ADC Value",
          data: values,
          tension: 0.35,
          borderColor: "#60a5ff",
          backgroundColor: "rgba(96,165,255,0.15)",
          pointRadius: 3,
          fill: true,
        },
      ],
    };
  }, [items]);

  const options = {
    responsive: true,
    animation: false,
    scales: {
      x: { ticks: { color: "#9ca3af", maxRotation: 45, minRotation: 45 } },
      y: {
        ticks: { color: "#9ca3af" },
        grid: { color: "rgba(255,255,255,0.06)" },
      },
    },
    plugins: {
      legend: { labels: { color: "#e5e7eb" } },
      tooltip: {
        callbacks: {
          label: (ctx) => `Value: ${ctx.parsed.y}`,
        },
      },
    },
  };

  return (
    <div className="bg-panel border border-white/5 rounded-2xl p-6 card-glow h-full">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="uppercase tracking-[0.2em] text-xs text-slate-400">
            Realtime chart
          </p>
          <h3 className="text-lg font-semibold">Usage over time</h3>
        </div>
      </div>
      <Line options={options} data={chartData} height={200} />
    </div>
  );
}
