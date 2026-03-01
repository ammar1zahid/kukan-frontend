"use client";

import React from "react";
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from "chart.js";
import { Radar } from "react-chartjs-2";

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip);

interface SkillRadarProps {
  skills: Record<string, number>;
  size?: number;
}

const skillLabels: Record<string, string> = {
  logic: "Logic",
  math: "Math",
  creative: "Creative",
  language: "Language",
  memory: "Memory",
};

export default function SkillRadar({ skills }: SkillRadarProps) {
  const labels = Object.keys(skills).map((k) => skillLabels[k] || k);
  const values = Object.values(skills);

  const data = {
    labels,
    datasets: [
      {
        label: "Skill Proficiency",
        data: values,
        backgroundColor: "rgba(255, 111, 145, 0.2)",
        borderColor: "#FF6F91",
        borderWidth: 2,
        pointBackgroundColor: "#FF6F91",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 5,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    scales: {
      r: {
        beginAtZero: true,
        max: 100,
        ticks: {
          stepSize: 20,
          display: false,
        },
        grid: {
          color: "rgba(0,0,0,0.06)",
        },
        pointLabels: {
          font: { size: 12, weight: 600 as const },
          color: "#2E2E3A",
        },
      },
    },
    plugins: {
      legend: { display: false },
    },
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      <Radar data={data} options={options} />
    </div>
  );
}
