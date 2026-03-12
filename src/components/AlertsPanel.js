import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import './styles.css';
const severityOrder = ['critical', 'warning', 'info'];
const severityLabels = {
    critical: 'Critical',
    warning: 'Warning',
    info: 'Info',
};
const severityToBadge = {
    info: 'badge-info',
    warning: 'badge-warning',
    critical: 'badge-critical',
};
export const AlertsPanel = ({ alerts, severityCounts, timeline }) => {
    const sortedAlerts = [...alerts].sort((a, b) => (a.triggeredAt > b.triggeredAt ? -1 : 1));
    return (_jsxs("div", { className: "panel", children: [_jsxs("div", { className: "panel-header", children: [_jsx("div", { className: "panel-title", children: "Live Alerts" }), _jsxs("span", { className: "panel-subtle", children: [sortedAlerts.length, " active"] })] }), severityCounts && (_jsx("div", { className: "summary-severity-row", children: severityOrder.map((severity) => (_jsxs("span", { className: `severity-pill severity-pill-${severity}`, children: [severityLabels[severity], " \u00B7 ", severityCounts[severity] ?? 0] }, severity))) })), timeline && timeline.length > 0 && (_jsx("div", { className: "alert-timeline", "aria-label": "Alert activity timeline", children: timeline.map((bucket) => (_jsxs("div", { className: "alert-timeline-bar", children: [_jsx("div", { className: "timeline-label", children: new Date(bucket.bucket).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) }), _jsx("div", { className: "timeline-stack", children: severityOrder.map((severity) => (_jsx("span", { className: `timeline-segment timeline-segment-${severity}`, style: { flex: bucket.counts[severity] } }, `${bucket.bucket}-${severity}`))) })] }, bucket.bucket))) })), _jsxs("div", { className: "alerts-list", children: [sortedAlerts.map((alert) => (_jsxs("div", { className: "alert-chip", children: [_jsxs("div", { children: [_jsx("strong", { children: alert.message }), _jsx("div", { className: "panel-subtle", children: new Date(alert.triggeredAt).toLocaleString() })] }), _jsx("div", { className: `badge ${severityToBadge[alert.severity]}`, children: alert.severity })] }, alert.alertId))), !sortedAlerts.length && _jsx("div", { className: "panel-subtle", children: "No alerts right now" })] })] }));
};
