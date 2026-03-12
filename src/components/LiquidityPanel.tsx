import React, { useMemo, useState } from 'react';
import './styles.css';

interface LiquidityPanelProps {
  runwayDays: number | null;
  averageMonthlyOutflow: number;
  cashValue: number;
}

const formatCurrency = (value: number) =>
  value.toLocaleString(undefined, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

export const LiquidityPanel: React.FC<LiquidityPanelProps> = ({ runwayDays, averageMonthlyOutflow, cashValue }) => {
  const [monthlyContribution, setMonthlyContribution] = useState(500);

  const extraRunway = useMemo(() => {
    if (!averageMonthlyOutflow) {
      return null;
    }
    const extraDays = (monthlyContribution / averageMonthlyOutflow) * 30;
    return runwayDays !== null ? Math.round(extraDays) : Math.round((cashValue + monthlyContribution) / averageMonthlyOutflow) * 30;
  }, [averageMonthlyOutflow, monthlyContribution, runwayDays, cashValue]);

  const projectedRunway = runwayDays !== null && extraRunway !== null ? runwayDays + extraRunway : null;

  return (
    <div className="panel liquidity-panel">
      <div className="panel-header">
        <div>
          <div className="panel-title">Liquidity runway</div>
          <div className="panel-subtle">Cash buffer & contribution impact</div>
        </div>
        <div className="panel-value small">
          {runwayDays !== null ? `${runwayDays} days` : 'Awaiting cash data'}
        </div>
      </div>
      <div className="liquidity-main">
        <div className="liquidity-metric">
          <span className="panel-subtle">Cash available</span>
          <strong>{formatCurrency(cashValue)}</strong>
        </div>
        <div className="liquidity-metric">
          <span className="panel-subtle">Monthly outflow</span>
          <strong>{averageMonthlyOutflow ? formatCurrency(averageMonthlyOutflow) : '—'}</strong>
        </div>
      </div>
      <label className="panel-subtle" htmlFor="contribution-slider">
        Simulate monthly contribution ({formatCurrency(monthlyContribution)})
      </label>
      <input
        id="contribution-slider"
        type="range"
        min={0}
        max={2000}
        step={50}
        value={monthlyContribution}
        onChange={(event) => setMonthlyContribution(Number(event.target.value))}
      />
      <div className="liquidity-comparison">
        <div>
          <div className="panel-subtle">Projected runway</div>
          <div className="panel-value large">
            {projectedRunway !== null ? `${projectedRunway} days` : 'Awaiting data'}
          </div>
        </div>
        <div className="liquidity-impact">
          {averageMonthlyOutflow ? (
            <span>
              {formatCurrency(monthlyContribution)} adds ~{extraRunway ?? 0} days
            </span>
          ) : (
            <span className="panel-subtle">Contributions await historical outflow</span>
          )}
        </div>
      </div>
    </div>
  );
};
