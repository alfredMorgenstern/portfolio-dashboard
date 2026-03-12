import React from 'react';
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
import { usePortfolioSubscription, SpacetimeClient } from '../hooks';
import './styles.css';

interface PortfolioDashboardProps {
  client: SpacetimeClient | null;
  tenantId: string;
}

const formatCurrency = (value: number) =>
  value.toLocaleString(undefined, { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 });

export const PortfolioDashboard: React.FC<PortfolioDashboardProps> = ({ client, tenantId }) => {
  const { state, metrics, workingCharts, alerts } = usePortfolioSubscription(client, tenantId);
  const {
    timeline: valuationTimeline,
    allocationPoints,
    alertTimeline,
    projectionTrajectory,
  } = workingCharts;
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

  return (
    <section className="dashboard-root">
      <div className="dashboard-grid summary-row">
        <SummaryPanel metrics={metrics} alertCount={alerts.length} />
      </div>

      <div className="dashboard-grid">
        <ChartPanel
          title="Total Value"
          value={formatCurrency(metrics.totalValue)}
          subtitle={latestSnapshot ? `${formatCurrency(metrics.investedValue)} invested` : 'Awaiting snapshot'}
          trend={trendLabel}
          chartPoints={valuationTimeline}
          accent="var(--accent-strong)"
        />
        <ChartPanel
          title="Allocation Focus"
          value={topAllocation ? `${topAllocation.percentage.toFixed(1)}% · ${topAllocation.label}` : 'Standing by'}
          subtitle="Top sectors / assets"
          chartPoints={allocationPoints}
          accent="var(--accent)"
        />
        <div className="panel risk-panel">
          <div className="panel-header">
            <div>
              <div className="panel-title">Risk Score</div>
              <div className="panel-value">{metrics.riskScore.toFixed(1)}</div>
            </div>
            <div className="panel-subtle">{metrics.riskGuidance === 'heightened' ? 'Elevated oversight' : 'Balanced view'}</div>
          </div>
          <div className="risk-meter">
            <span className="risk-meter-track">
              <span className="risk-meter-fill" style={{ width: `${riskProgress}%`, background: riskColor }} />
            </span>
          </div>
          <div className="panel-subtle">
            Latest snapshot: {latestSnapshot ? new Date(latestSnapshot.timestamp).toLocaleString() : '—'}
          </div>
        </div>
      </div>

      <div className="dashboard-grid planning-row">
        <LiquidityPanel
          runwayDays={metrics.liquidityRunwayDays}
          averageMonthlyOutflow={metrics.averageMonthlyOutflow}
          cashValue={metrics.cashValue}
        />
        <DiversificationPanel slices={metrics.diversificationSlices} score={metrics.diversificationScore} />
        <ScenarioLabPanel insights={metrics.scenarioInsights} />
      </div>

      <div className="dashboard-grid positions-row">
        <PositionsPanel positions={metrics.positionRows} />
      </div>

      <div className="dashboard-grid exposures-row">
        <ExposurePanel exposures={metrics.exposureInsights} maxDrift={metrics.maxDrift} />
      </div>

      <div className="dashboard-grid components-row">
        <AlertsPanel alerts={alerts} severityCounts={metrics.alertSeverityCounts} timeline={alertTimeline} />
        <ProjectionPanel
          projections={Object.values(state.projections)}
          scenarioTotals={metrics.projectionScenarios}
          trajectory={projectionTrajectory}
        />
      </div>

      <div className="dashboard-grid planning-row">
        <RebalancePanel opportunities={metrics.rebalanceOpportunities} maxDrift={metrics.maxDrift} />
      </div>
    </section>
  );
};
