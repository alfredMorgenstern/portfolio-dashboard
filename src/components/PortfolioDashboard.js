import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ChartPanel } from './ChartPanel';
import { AlertsPanel } from './AlertsPanel';
import { ProjectionPanel } from './ProjectionPanel';
import { SummaryPanel } from './SummaryPanel';
import { ExposurePanel } from './ExposurePanel';
import { PositionsPanel } from './PositionsPanel';
import { RebalancePanel } from './RebalancePanel';
import { ScenarioLabPanel } from './ScenarioLabPanel';
import { LiquidityPanel } from './LiquidityPanel';
import { DiversificationPanel } from './DiversificationPanel';
import { usePortfolioSubscription } from '../hooks';
import './styles.css';
const formatCurrency = (value) => value.toLocaleString(undefined, { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 });
export const PortfolioDashboard = ({ client, tenantId }) => {
    const { state, metrics, workingCharts, alerts } = usePortfolioSubscription(client, tenantId);
    const { timeline: valuationTimeline, allocationPoints, alertTimeline, projectionTrajectory, } = workingCharts;
    const latestSnapshot = metrics.latestSnapshot;
    const topAllocation = metrics.allocationBreakdown[0];
    const trendLabel = valuationTimeline.length
        ? `${formatCurrency(valuationTimeline[valuationTimeline.length - 1].value)} @ latest`
        : undefined;
    const riskColor = metrics.riskGuidance === 'heightened'
        ? 'var(--danger)'
        : metrics.riskGuidance === 'watch'
            ? 'var(--warning)'
            : 'var(--accent)';
    const riskProgress = Math.min(Math.max(metrics.riskScore, 0), 100);
    return (_jsxs("section", { className: "dashboard-root", children: [_jsx("div", { className: "dashboard-grid summary-row", children: _jsx(SummaryPanel, { metrics: metrics, alertCount: alerts.length }) }), _jsxs("div", { className: "dashboard-grid", children: [_jsx(ChartPanel, { title: "Total Value", value: formatCurrency(metrics.totalValue), subtitle: latestSnapshot ? `${formatCurrency(metrics.investedValue)} invested` : 'Awaiting snapshot', trend: trendLabel, chartPoints: valuationTimeline, accent: "var(--accent-strong)" }), _jsx(ChartPanel, { title: "Allocation Focus", value: topAllocation ? `${topAllocation.percentage.toFixed(1)}% · ${topAllocation.label}` : 'Standing by', subtitle: "Top sectors / assets", chartPoints: allocationPoints, accent: "var(--accent)" }), _jsxs("div", { className: "panel risk-panel", children: [_jsxs("div", { className: "panel-header", children: [_jsxs("div", { children: [_jsx("div", { className: "panel-title", children: "Risk Score" }), _jsx("div", { className: "panel-value", children: metrics.riskScore.toFixed(1) })] }), _jsx("div", { className: "panel-subtle", children: metrics.riskGuidance === 'heightened' ? 'Elevated oversight' : 'Balanced view' })] }), _jsx("div", { className: "risk-meter", children: _jsx("span", { className: "risk-meter-track", children: _jsx("span", { className: "risk-meter-fill", style: { width: `${riskProgress}%`, background: riskColor } }) }) }), _jsxs("div", { className: "panel-subtle", children: ["Latest snapshot: ", latestSnapshot ? new Date(latestSnapshot.timestamp).toLocaleString() : '—'] })] })] }), _jsxs("div", { className: "dashboard-grid planning-row", children: [_jsx(LiquidityPanel, { runwayDays: metrics.liquidityRunwayDays, averageMonthlyOutflow: metrics.averageMonthlyOutflow, cashValue: metrics.cashValue }), _jsx(DiversificationPanel, { slices: metrics.diversificationSlices, score: metrics.diversificationScore }), _jsx(ScenarioLabPanel, { insights: metrics.scenarioInsights })] }), _jsx("div", { className: "dashboard-grid positions-row", children: _jsx(PositionsPanel, { positions: metrics.positionRows }) }), _jsx("div", { className: "dashboard-grid exposures-row", children: _jsx(ExposurePanel, { exposures: metrics.exposureInsights, maxDrift: metrics.maxDrift }) }), _jsxs("div", { className: "dashboard-grid components-row", children: [_jsx(AlertsPanel, { alerts: alerts, severityCounts: metrics.alertSeverityCounts, timeline: alertTimeline }), _jsx(ProjectionPanel, { projections: Object.values(state.projections), scenarioTotals: metrics.projectionScenarios, trajectory: projectionTrajectory })] }), _jsx("div", { className: "dashboard-grid planning-row", children: _jsx(RebalancePanel, { opportunities: metrics.rebalanceOpportunities, maxDrift: metrics.maxDrift }) })] }));
};
