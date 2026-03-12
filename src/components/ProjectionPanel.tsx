import React from 'react';
import { ProjectionRecord } from '../schema';
import { ProjectionTrajectoryPoint } from '../reducers';
import './styles.css';

interface ProjectionPanelProps {
  projections: ProjectionRecord[];
  scenarioTotals?: Record<string, number>;
  trajectory?: ProjectionTrajectoryPoint[];
}

const formatCurrency = (value: number) => value.toLocaleString(undefined, { style: 'currency', currency: 'EUR' });

export const ProjectionPanel: React.FC<ProjectionPanelProps> = ({ projections, scenarioTotals, trajectory }) => {
  const sorted = [...projections].sort((a, b) => a.horizonDays - b.horizonDays);
  return (
    <div className="panel">
      <div className="panel-header">
        <div className="panel-title">Projections</div>
        <div className="panel-subtle">Baseline, bull, bear scenarios</div>
      </div>
      {scenarioTotals && (
        <div className="projection-pill-row">
          {Object.entries(scenarioTotals).map(([scenario, value]) => (
            <span key={scenario} className={`projection-pill projection-pill-${scenario}`}>
              {scenario} · {formatCurrency(value)}
            </span>
          ))}
        </div>
      )}
      {trajectory && trajectory.length > 0 && (
        <div className="projection-trajectory" aria-label="Projection confidence timeline">
          {trajectory.map((point) => (
            <div
              key={`${point.scenario}-${point.horizonDays}`}
              className="projection-trajectory-row"
            >
              <div className="projection-trajectory-meta">
                <span className="panel-subtle">
                  {point.horizonDays} days · {point.scenario}
                </span>
                <span className="projection-confidence-value">
                  {Math.round(point.confidence * 100)}% confidence
                </span>
              </div>
              <div className="projection-confidence-track">
                <span
                  className={`projection-confidence-fill projection-confidence-fill-${point.scenario}`}
                  style={{ width: `${Math.round(point.confidence * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
      <table className="projection-table" aria-label="Projection summary">
        <thead>
          <tr>
            <th>Horizon</th>
            <th>Scenario</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((projection) => (
            <tr key={projection.projectionId}>
              <td>{projection.horizonDays} days</td>
              <td>{projection.scenario}</td>
              <td>{formatCurrency(projection.projectedValue)}</td>
            </tr>
          ))}
          {!sorted.length && (
            <tr>
              <td colSpan={3} className="panel-subtle">
                Waiting for projection snapshots
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
