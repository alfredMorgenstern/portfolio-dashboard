import React from 'react';
import { RebalanceOpportunity } from '../reducers';
import './styles.css';

interface RebalancePanelProps {
  opportunities: RebalanceOpportunity[];
  maxDrift: number;
}

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

export const RebalancePanel: React.FC<RebalancePanelProps> = ({ opportunities, maxDrift }) => {
  const topOpportunities = opportunities.slice(0, 4);
  return (
    <div className="panel rebalance-panel">
      <div className="panel-header">
        <div>
          <div className="panel-title">Rebalance guidance</div>
          <div className="panel-subtle">Drift vs target allocations</div>
        </div>
        <div className="panel-value small">Max drift {maxDrift.toFixed(1)}%</div>
      </div>
      <div className="rebalance-list">
        {topOpportunities.length ? (
          topOpportunities.map((opportunity) => (
            <div key={opportunity.assetClass} className="rebalance-row">
              <div>
                <div className="exposure-label">{opportunity.assetClass}</div>
                <div className="exposure-sub">
                  {formatPercent(opportunity.currentAllocation)} vs {formatPercent(opportunity.targetAllocation)}
                </div>
              </div>
              <div className="rebalance-meta">
                <span className={`rebalance-pill rebalance-pill-${opportunity.signal}`}>{opportunity.suggestion}</span>
                <div className={opportunity.drift > 0 ? 'rebalance-drift positive' : 'rebalance-drift negative'}>
                  {opportunity.drift >= 0 ? '+' : ''}{opportunity.drift.toFixed(1)}%
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="panel-subtle">Allocation data pending…</div>
        )}
      </div>
    </div>
  );
};
