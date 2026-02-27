import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

import type { SimulationData } from '../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface Props {
  data: SimulationData;
}

const SimulationChart: React.FC<Props> = ({ data }) => {
  const chartData = {
    labels: data.time.map(t => t.toFixed(1)),
    datasets: [
      {
        label: 'Infected (Panic)',
        data: data.infected,
        borderColor: '#ef4444', 
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Susceptible',
        data: data.susceptible,
        borderColor: '#06b6d4', 
        tension: 0.4,
      },
      {
        label: 'Recovered',
        data: data.recovered,
        borderColor: '#22c55e', 
        tension: 0.4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' as const, labels: { color: '#94a3b8' } },
      tooltip: { mode: 'index' as const, intersect: false },
    },
    scales: {
      x: { grid: { color: '#1e293b' }, ticks: { color: '#64748b' } },
      y: { grid: { color: '#1e293b' }, ticks: { color: '#64748b' } },
    },
    interaction: {
        mode: 'nearest' as const,
        axis: 'x' as const,
        intersect: false
    }
  };

  return <Line data={chartData} options={options} />;
};

export default SimulationChart;