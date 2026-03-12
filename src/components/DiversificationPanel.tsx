import React from 'react';
import { DiversificationSlice } from '../reducers';
import './styles.css';

interface DiversificationPanelProps {
  slices: DiversificationSlice[];
  score: number;
}

const gradientClass = (signal: DiversificationSlice['signal']) => {
  switch (signal) {
    case 'overweight':
      return 'diversification-card-overweight';
    case 'underweight':
      return 'diversification-card-underweight';
    default:
      return 'diversification-card-neutral';
  }
};

export const DiversificationPanel: React.FC<DiversificationPanelProps> = ({ slices, score }) => {
  const sorted = [...slices].sort((a, b) => b.allocationPct - a.allocationPct);
  return (
    <div className="panel diversification-panel">
      <div className="panel-header">
        <div>
          <div className="panel-title">Diversification</div>
          <div className="panel-subtle">Heatmap of allocation balance</div>
        </div>
        <div className="diversification-score">
          <span className="panel-subtle">Score</span>
          <strong>{Math.round(score * 100)}%</strong>
        </div>
      </div>
      <div className="diversification-grid">
        {sorted.length ? (
          sorted.map((slice) => (
            <div key={slice.assetClass} className={`diversification-card ${gradientClass(slice.signal)}`}>
              <div className="diversification-card-header">
                <span className="diversification-card-label">{slice.assetClass}</span>
                <span className="panel-subtle">{slice.allocationPct.toFixed(1)}%</span>
              </div>
              <div className="diversification-card-body">
                <div className="diversification-card-bar">
                  <span style={{ width: `${Math.min(100, Math.abs(slice.drift) * 2)}%` }} />
                </div>
                <div className="diversification-card-note">
                  {slice.drift >= 0 ? 'Overweight' : 'Underweight'} · Drift {slice.drift.toFixed(1)}%
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="panel-subtle">Allocation information still arriving…</div>
        )}
      </div>
    </div>
  );
};
