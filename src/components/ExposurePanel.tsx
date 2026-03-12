import React from 'react';
import { ExposureInsight } from '../reducers';
import './styles.css';

interface ExposurePanelProps {
  exposures: ExposureInsight[];
  maxDrift: number;
}

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

const signalColor: Record<ExposureInsight['signal'], string> = {
  overweight: 'var(--danger)',
  underweight: 'var(--warning)',
  neutral: 'var(--accent)',
};

const signalLabel: Record<ExposureInsight['signal'], string> = {
  overweight: 'Overweight',
  underweight: 'Underweight',
  neutral: 'Neutral',
};

export const ExposurePanel: React.FC<ExposurePanelProps> = ({ exposures, maxDrift }) => {
  const displayEntries = exposures.slice(0, 4);
  return (
    <div className="panel exposure-panel">
      <div className="panel-header">
        <div>
          <div className="panel-title">Exposure Drift</div>
          <div className="panel-value">{maxDrift.toFixed(1)}%</div>
        </div>
        <div className="panel-subtle">
          {exposures.length ? 'Guided allocation view' : 'Waiting for exposures'}
        </div>
      </div>
      <div className="exposure-list">
        {displayEntries.length ? (
          displayEntries.map((exposure) => (
            <div key={exposure.assetClass} className="exposure-row">
              <div>
                <div className="exposure-label">{exposure.assetClass}</div>
                <div className="exposure-sub">{formatPercent(exposure.currentAllocation)} vs {formatPercent(exposure.targetAllocation)}</div>
              </div>
              <div className="exposure-stack">
                <span className={`exposure-drift exposure-drift-${exposure.signal}`}>
                  {signalLabel[exposure.signal]} · {exposure.drift >= 0 ? '+' : ''}{exposure.drift.toFixed(1)}%
                </span>
                <div className="exposure-bar-track" aria-hidden="true">
                  <span
                    className="exposure-bar-fill"
                    style={{
                      width: `${Math.min(100, Math.abs(exposure.drift) * 2)}%`,
                      background: signalColor[exposure.signal],
                    }}
                  />
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="panel-subtle">Understanding allocation drift...</div>
        )}
      </div>
    </div>
  );
};
