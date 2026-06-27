import { Line } from "react-chartjs-2"
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend
} from "chart.js"

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend)

function NetworkChart() {
  const data = {
    labels: ["10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM"],
    datasets: [
      {
        label: "Bandwidth (MB/s)",
        data: [12, 19, 15, 22, 30, 25],
        borderColor: "#3b82f6",
        backgroundColor: "rgba(59,130,246,.3)",
        fill: true,
        tension: 0.3
      },
      {
        label: "Latency (ms)",
        data: [50, 40, 60, 35, 45, 55],
        borderColor: "#ef4444",
        backgroundColor: "rgba(239,68,68,.3)",
        fill: true,
        tension: 0.3
      }
    ]
  }

  const options = {
    responsive: true,
    plugins: {
      legend: { position: "top", labels: { color: "white" } },
      tooltip: { enabled: true }
    },
    scales: {
      x: { ticks: { color: "white" }, grid: { color: "rgba(255,255,255,.1)" } },
      y: { ticks: { color: "white" }, grid: { color: "rgba(255,255,255,.1)" } }
    }
  }

  return (
    <div style={{ background: "rgba(255,255,255,.08)", borderRadius: "15px", padding: "20px" }}>
      <Line data={data} options={options} />
    </div>
  )
}

export default NetworkChart
