"use client";

import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface AnalyticsChartsProps {
  weeklyXP: number[];
  completionRate: number;
  avgScore: number;
  skillBreakdown: Record<string, number>;
}

export function XPTimeline({ weeklyXP }: { weeklyXP: number[] }) {
  const data = {
    labels: days,
    datasets: [
      {
        label: "XP Earned",
        data: weeklyXP,
        borderColor: "#FF6F91",
        backgroundColor: "rgba(255, 111, 145, 0.1)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "#FF6F91",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 5,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: "rgba(0,0,0,0.04)" },
        ticks: { font: { size: 11 } },
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 } },
      },
    },
  };

  return (
    <div className="h-56">
      <Line data={data} options={options} />
    </div>
  );
}

export function CompletionDonut({
  completionRate,
}: {
  completionRate: number;
}) {
  const data = {
    labels: ["Completed", "Remaining"],
    datasets: [
      {
        data: [completionRate * 100, (1 - completionRate) * 100],
        backgroundColor: ["#8EE3AF", "#E6E8EC"],
        borderWidth: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    cutout: "70%",
    plugins: {
      legend: { display: false },
    },
  };

  return (
    <div className="relative w-36 h-36 mx-auto">
      <Doughnut data={data} options={options} />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xl font-bold text-kk-text-primary">
          {Math.round(completionRate * 100)}%
        </span>
      </div>
    </div>
  );
}

export function SkillBars({
  skillBreakdown,
}: {
  skillBreakdown: Record<string, number>;
}) {
  const labels = Object.keys(skillBreakdown).map(
    (k) => k.charAt(0).toUpperCase() + k.slice(1)
  );
  const values = Object.values(skillBreakdown);

  const colors = [
    "#6EC6FF",
    "#FF6F91",
    "#C8B6FF",
    "#FFD166",
    "#8EE3AF",
  ];

  const data = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: colors.slice(0, labels.length),
        borderRadius: 6,
        barThickness: 28,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: "y" as const,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        beginAtZero: true,
        max: 100,
        grid: { color: "rgba(0,0,0,0.04)" },
        ticks: { font: { size: 11 } },
      },
      y: {
        grid: { display: false },
        ticks: { font: { size: 12, weight: 500 as const } },
      },
    },
  };

  return (
    <div className="h-48">
      <Bar data={data} options={options} />
    </div>
  );
}

export default function AnalyticsCharts({
  weeklyXP,
  completionRate,
  avgScore,
  skillBreakdown,
}: AnalyticsChartsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-kk-text-primary mb-3">
          XP Timeline (This Week)
        </h3>
        <XPTimeline weeklyXP={weeklyXP} />
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-kk-text-primary mb-3">
          Task Completion
        </h3>
        <CompletionDonut completionRate={completionRate} />
        <p className="text-center text-sm text-kk-text-secondary mt-2">
          Average Score: <b>{avgScore}%</b>
        </p>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm md:col-span-2">
        <h3 className="text-sm font-semibold text-kk-text-primary mb-3">
          Skill Breakdown
        </h3>
        <SkillBars skillBreakdown={skillBreakdown} />
      </div>
    </div>
  );
}
