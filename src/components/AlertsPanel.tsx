import React from 'react';
import { AlertRecord, AlertSeverity } from '../schema';
import { AlertTimelinePoint } from '../reducers';
import './styles.css';

const severityOrder: AlertSeverity[] = ['critical', 'warning', 'info'];
const severityLabels: Record<AlertSeverity, string> = {
  critical: 'Critical',
  warning: 'Warning',
  info: 'Info',
};

const severityToBadge = {
  info: 'badge-info',
  warning: 'badge-warning',
  critical: 'badge-critical',
} as const;

interface AlertsPanelProps {
  alerts: AlertRecord[];
  severityCounts?: Record<AlertSeverity, number>;
  timeline?: AlertTimelinePoint[];
}

export const AlertsPanel: React.FC<AlertsPanelProps> = ({ alerts, severityCounts, timeline }) => {
  const sortedAlerts = [...alerts].sort((a, b) => (a.triggeredAt > b.triggeredAt ? -1 : 1));
  return (
    <div className="panel">
      <div className="panel-header">
        <div className="panel-title">Live Alerts</div>
        <span className="panel-subtle">{sortedAlerts.length} active</span>
      </div>
      {severityCounts && (
        <div className="summary-severity-row">
          {severityOrder.map((severity) => (
            <span key={severity} className={`severity-pill severity-pill-${severity}`}>
              {severityLabels[severity]} · {severityCounts[severity] ?? 0}
            </span>
          ))}
        </div>
      )}
      {timeline && timeline.length > 0 && (
        <div className="alert-timeline" aria-label="Alert activity timeline">
          {timeline.map((bucket) => (
            <div key={bucket.bucket} className="alert-timeline-bar">
              <div className="timeline-label">
                {new Date(bucket.bucket).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </div>
              <div className="timeline-stack">
                {severityOrder.map((severity) => (
                  <span
                    key={`${bucket.bucket}-${severity}`}
                    className={`timeline-segment timeline-segment-${severity}`}
                    style={{ flex: bucket.counts[severity] }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="alerts-list">
        {sortedAlerts.map((alert) => (
          <div key={alert.alertId} className="alert-chip">
            <div>
              <strong>{alert.message}</strong>
              <div className="panel-subtle">{new Date(alert.triggeredAt).toLocaleString()}</div>
            </div>
            <div className={`badge ${severityToBadge[alert.severity]}`}>
              {alert.severity}
            </div>
          </div>
        ))}
        {!sortedAlerts.length && <div className="panel-subtle">No alerts right now</div>}
      </div>
    </div>
  );
};
