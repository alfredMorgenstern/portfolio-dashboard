import React from 'react';
import { AlertSeverity } from '../schema';
import { PortfolioMetrics } from '../reducers';
import './styles.css';

interface SummaryPanelProps {
  metrics: PortfolioMetrics;
  alertCount: number;
}

const formatCurrency = (value: number) =>
  value.toLocaleString(undefined, { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 });

const severityOrder: AlertSeverity[] = ['critical', 'warning', 'info'];
const guidanceLabels: Record<PortfolioMetrics['riskGuidance'], string> = {
  calm: 'Calm · allocations stable',
  watch: 'Watching · exposures shifting',
  heightened: 'Heightened · extra oversight',
};

export const SummaryPanel: React.FC<SummaryPanelProps> = ({ metrics, alertCount }) => {
  return (
    <div className="panel summary-panel">
      <div className="panel-header">
        <div>
          <div className="panel-title">Snapshot</div>
          <div className="panel-value">{formatCurrency(metrics.totalValue)}</div>
        </div>
        <div className="panel-subtle">{guidanceLabels[metrics.riskGuidance]}</div>
      </div>
      <div className="summary-grid">
        <div>
          <div className="summary-label">Invested Capital</div>
          <div className="summary-value small">{formatCurrency(metrics.investedValue)}</div>
        </div>
        <div>
          <div className="summary-label">Cash / Buffers</div>
          <div className="summary-value small">{formatCurrency(metrics.cashValue)}</div>
        </div>
        <div>
          <div className="summary-label">Risk Score</div>
          <div className="summary-value small">{metrics.riskScore.toFixed(1)}</div>
        </div>
        <div>
          <div className="summary-label">Alerts</div>
          <div className="summary-value small">{alertCount}</div>
        </div>
      </div>
      <div className="confidence-row">
        <div className="confidence-label">Confidence</div>
        <div className="confidence-meter" aria-label="Risk confidence">
          <span className="confidence-status">{metrics.riskConfidenceLabel}</span>
          <div className="confidence-track">
            <span
              className={`confidence-fill confidence-fill-${metrics.riskConfidenceLabel}`}
              style={{ width: `${metrics.riskConfidenceScore}%` }}
            />
          </div>
          <span className="confidence-score">{metrics.riskConfidenceScore}%</span>
        </div>
      </div>
      <div className="summary-severity-row">
        {severityOrder.map((severity) => (
          <span key={severity} className={`severity-pill severity-pill-${severity}`}>
            {severity} · {metrics.alertSeverityCounts[severity] ?? 0}
          </span>
        ))}
      </div>
    </div>
  );
};
