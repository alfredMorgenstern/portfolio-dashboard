import React from 'react';
import { AlertSeverity } from '../schema';
import { PortfolioMetrics, valuationHorizons } from '../reducers';
import './styles.css';

interface TrendPanelProps {
  momentum: PortfolioMetrics['valuationMomentum'];
  projectionInsights: PortfolioMetrics['projectionConfidenceInsights'];
  alertTimelineRecords: PortfolioMetrics['alertTimelineRecords'];
}

const formatCurrency = (value: number) =>
  value.toLocaleString(undefined, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

const severityOrder: AlertSeverity[] = ['critical', 'warning', 'info'];

export const TrendPanel: React.FC<TrendPanelProps> = ({ momentum, projectionInsights, alertTimelineRecords }) => {
  const highlights = projectionInsights.slice(0, 4);
  const timeline = alertTimelineRecords.slice(-6);

  return (
    <div className="panel trend-panel">
      <div className="panel-header">
        <div>
          <div className="panel-title">Momentum & confidence</div>
          <div className="panel-subtle">Valuation trends, projections, alert cadence</div>
        </div>
      </div>
      <div className="trend-momentum-grid">
        {valuationHorizons.map((horizon) => {
          const entry = momentum[horizon];
          const positive = entry?.changePct >= 0;
          return (
            <div key={horizon} className="trend-card">
              <div className="trend-card-label">{horizon}</div>
              <div className="trend-card-value">{formatCurrency(entry?.toValue ?? 0)}</div>
              <div className={`trend-card-change ${positive ? 'positive' : 'negative'}`}>
                {entry?.label ?? 'Awaiting data'}
              </div>
            </div>
          );
        })}
      </div>
      <div className="projection-confidence-panel">
        <div className="panel-subtle">Projection confidence</div>
        {highlights.length ? (
          highlights.map((insight) => (
            <div key={`${insight.scenario}-${insight.insightId}`} className="projection-confidence-row">
              <div className="projection-confidence-meta">
                <span className="projection-confidence-horizon">{insight.horizonDays} days</span>
                <span className="projection-confidence-score">{Math.round(insight.confidenceScore * 100)}%</span>
              </div>
              <div className={`projection-confidence-fill projection-confidence-fill-${insight.scenario}`} style={{ width: `${Math.round(insight.confidenceScore * 100)}%` }} />
              <div className="projection-confidence-note">{insight.note || 'No note provided'}</div>
            </div>
          ))
        ) : (
          <div className="panel-subtle">Waiting for scenario insights…</div>
        )}
      </div>
      <div className="trend-alerts-panel">
        <div className="panel-subtle">Alert timeline</div>
        {timeline.length ? (
          <div className="trend-alerts-grid">
            {timeline.map((record) => (
              <div key={record.timelineId} className="trend-alert-card">
                <div className="trend-alert-date">
                  {new Date(record.bucketStart).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </div>
                <div className="trend-alert-count">{record.count} events</div>
                <div className="trend-alert-severity-row">
                  {severityOrder.map((severity) => (
                    <span
                      key={`${record.timelineId}-${severity}`}
                      className={`trend-alert-dot trend-alert-dot-${severity} ${record.severity === severity ? 'active' : ''}`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="panel-subtle">No alert history yet</div>
        )}
      </div>
    </div>
  );
};
