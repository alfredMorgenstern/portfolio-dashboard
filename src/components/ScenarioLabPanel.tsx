import React, { useMemo, useState } from 'react';
import { ScenarioInsight } from '../reducers';
import './styles.css';

interface ScenarioLabPanelProps {
  insights: ScenarioInsight[];
}

const formatCurrency = (value: number) =>
  value.toLocaleString(undefined, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

const scenarioOrder: ScenarioInsight['scenario'][] = ['baseline', 'bull', 'bear'];

export const ScenarioLabPanel: React.FC<ScenarioLabPanelProps> = ({ insights }) => {
  const [selectedScenario, setSelectedScenario] = useState<ScenarioInsight['scenario']>(insights[0]?.scenario ?? 'baseline');
  const [horizon, setHorizon] = useState(90);

  const scenarioMap = useMemo(() => {
    const map: Record<string, ScenarioInsight> = {} as Record<string, ScenarioInsight>;
    insights.forEach((insight) => {
      map[insight.scenario] = map[insight.scenario]
        ? map[insight.scenario].confidence >= insight.confidence
          ? map[insight.scenario]
          : insight
        : insight;
    });
    return map;
  }, [insights]);

  const selectedInsight = scenarioMap[selectedScenario] ?? insights[0];

  return (
    <div className="panel scenario-lab-panel">
      <div className="panel-header">
        <div>
          <div className="panel-title">Scenario Lab</div>
          <div className="panel-subtle">Control horizon · explore confidences</div>
        </div>
        <div className="panel-subtle">{selectedInsight ? `${selectedInsight.scenario} · ${selectedInsight.horizonDays} days` : 'Waiting for scenarios'}</div>
      </div>
      <div className="scenario-pills" role="tablist">
        {scenarioOrder.map((scenario) => {
          const insight = scenarioMap[scenario];
          return (
            <button
              key={scenario}
              type="button"
              className={`scenario-pill ${selectedScenario === scenario ? 'active' : ''}`}
              onClick={() => setSelectedScenario(scenario)}
            >
              <span>{scenario}</span>
              <small>{insight ? `${Math.round(insight.confidence * 100)}%` : '—'}</small>
            </button>
          );
        })}
      </div>
      <div className="scenario-controls">
        <label className="panel-subtle" htmlFor="scenario-horizon">
          Projection horizon ({horizon} days)
        </label>
        <input
          id="scenario-horizon"
          type="range"
          min={30}
          max={365}
          step={15}
          value={horizon}
          onChange={(event) => setHorizon(Number(event.target.value))}
        />
      </div>
      {selectedInsight ? (
        <div className="scenario-summary">
          <div className="scenario-summary-value">{formatCurrency(selectedInsight.projectedValue)}</div>
          <div className="panel-subtle">Confidence {Math.round(selectedInsight.confidence * 100)}%</div>
          <div className="scenario-summary-note">{selectedInsight.note || 'No additional notes provided.'}</div>
        </div>
      ) : (
        <div className="panel-subtle">Scenario data loading...</div>
      )}
    </div>
  );
};
