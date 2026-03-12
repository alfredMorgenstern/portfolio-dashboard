import React from 'react';
import { PositionRow } from '../reducers';
import './styles.css';

interface PositionsPanelProps {
  positions: PositionRow[];
}

const formatCurrency = (value: number) =>
  value.toLocaleString(undefined, { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 });

export const PositionsPanel: React.FC<PositionsPanelProps> = ({ positions }) => {
  const rowsToShow = positions.slice(0, 6);
  return (
    <div className="panel positions-panel">
      <div className="panel-header">
        <div>
          <div className="panel-title">Active positions</div>
          <div className="panel-subtle">Sorted by value · includes PnL</div>
        </div>
        <div className="panel-subtle">{positions.length} positions</div>
      </div>
      <div className="positions-table" aria-label="Active position overview">
        <div className="positions-row positions-header">
          <span>Asset</span>
          <span>Qty</span>
          <span>Value</span>
          <span>PnL</span>
        </div>
        {rowsToShow.map((position) => (
          <div key={position.assetId} className="positions-row">
            <span className="positions-label">
              <strong>{position.label}</strong>
              <span className="panel-subtle">{position.assetId}</span>
            </span>
            <span>{position.quantity.toFixed(2)}</span>
            <span>{formatCurrency(position.currentValue)}</span>
            <span className={`positions-pnl ${position.unrealizedPnl >= 0 ? 'positive' : 'negative'}`}>
              {position.unrealizedPnl >= 0 ? '+' : ''}
              {formatCurrency(position.unrealizedPnl)}
            </span>
          </div>
        ))}
        {!rowsToShow.length && (
          <div className="panel-subtle">Waiting on holdings...</div>
        )}
      </div>
    </div>
  );
};
