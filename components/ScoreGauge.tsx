
import React from 'react';

interface ScoreGaugeProps {
  score: number;
}

const ScoreGauge: React.FC<ScoreGaugeProps> = ({ score }) => {
  const clampedScore = Math.max(0, Math.min(100, score));
  const circumference = 2 * Math.PI * 52; // 2 * pi * r (radius is 52)
  const offset = circumference - (clampedScore / 100) * circumference;

  const getColor = (s: number) => {
    if (s < 40) return '#ef4444'; // red-500
    if (s < 70) return '#f59e0b'; // amber-500
    return '#22c55e'; // green-500
  };

  const color = getColor(clampedScore);

  return (
    <div className="relative w-48 h-48">
      <svg className="w-full h-full" viewBox="0 0 120 120">
        <circle
          className="text-gray-200 dark:text-gray-700"
          strokeWidth="10"
          stroke="currentColor"
          fill="transparent"
          r="52"
          cx="60"
          cy="60"
        />
        <circle
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          fill="transparent"
          r="52"
          cx="60"
          cy="60"
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: offset,
            transition: 'stroke-dashoffset 0.5s ease-in-out',
            transform: 'rotate(-90deg)',
            transformOrigin: '50% 50%'
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-extrabold" style={{ color: color }}>
          {clampedScore.toFixed(0)}
        </span>
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Poster Score</span>
      </div>
    </div>
  );
};

export default ScoreGauge;
