import React, { useId } from 'react';
import './styles.css';

interface ChartPoint {
  label: string;
  value: number;
}

interface ChartPanelProps {
  title: string;
  value: string;
  subtitle?: string;
  trend?: string;
  chartPoints: ChartPoint[];
  accent?: string;
}

const buildPath = (points: ChartPoint[]) => {
  if (!points.length) {
    return '';
  }

  const values = points.map((point) => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  return points
    .map((point, index) => {
      const x = (index / (points.length - 1 || 1)) * 100;
      const y = 100 - ((point.value - min) / range) * 100;
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');
};

const buildAreaPath = (points: ChartPoint[]) => {
  const path = buildPath(points);
  if (!path) {
    return '';
  }
  return `${path} L 100 100 L 0 100 Z`;
};

export const ChartPanel: React.FC<ChartPanelProps> = ({
  title,
  value,
  subtitle,
  trend,
  chartPoints,
  accent,
}) => {
  const path = buildPath(chartPoints);
  const areaPath = buildAreaPath(chartPoints);
  const gradientId = useId();

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <div className="panel-title">{title}</div>
          <div className="panel-value">{value}</div>
        </div>
        <div className="panel-subtle">{trend ?? subtitle}</div>
      </div>
      <div className="sparkline" aria-label={`${title} sparkline`}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width: '100%', height: '100%' }}>
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={accent ?? 'var(--accent)'} stopOpacity="0.45" />
              <stop offset="100%" stopColor={accent ?? 'var(--accent)'} stopOpacity="0.05" />
            </linearGradient>
          </defs>
          {areaPath && <path d={areaPath} fill={`url(#${gradientId})`} className="sparkline-area" />}
          <path d={path} fill="none" stroke={accent ?? 'var(--accent)'} className="sparkline-path" />
        </svg>
      </div>
    </div>
  );
};
