import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function BarChart({ data, labels, options }) {
  let chartData;

  if (Array.isArray(data)) {
    const registered = data.map(d => d[0]);
    const consulted = data.map(d => d[1]);

    chartData = {
      labels,
      datasets: [
        {
          label: "Registered",
          data: registered,
          backgroundColor: "#2563eb",
        },
        {
          label: "Consulted",
          data: consulted,
          backgroundColor: "#16a34a",
        },
      ],
    };
  } else if (data && data.labels && data.datasets) {
    chartData = data;
  } else {
    chartData = { labels: [], datasets: [] };
  }

  const defaultOptions = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
    },
  };

  const mergedOptions = { ...defaultOptions, ...(options || {}) };

  return <Bar data={chartData} options={mergedOptions} />;
}

export default BarChart;
