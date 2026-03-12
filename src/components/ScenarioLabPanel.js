import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import './styles.css';
const formatCurrency = (value) => value.toLocaleString(undefined, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const scenarioOrder = ['baseline', 'bull', 'bear'];
export const ScenarioLabPanel = ({ insights }) => {
    const [selectedScenario, setSelectedScenario] = useState(insights[0]?.scenario ?? 'baseline');
    const [horizon, setHorizon] = useState(90);
    const scenarioMap = useMemo(() => {
        const map = {};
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
    return (_jsxs("div", { className: "panel scenario-lab-panel", children: [_jsxs("div", { className: "panel-header", children: [_jsxs("div", { children: [_jsx("div", { className: "panel-title", children: "Scenario Lab" }), _jsx("div", { className: "panel-subtle", children: "Control horizon \u00B7 explore confidences" })] }), _jsx("div", { className: "panel-subtle", children: selectedInsight ? `${selectedInsight.scenario} · ${selectedInsight.horizonDays} days` : 'Waiting for scenarios' })] }), _jsx("div", { className: "scenario-pills", role: "tablist", children: scenarioOrder.map((scenario) => {
                    const insight = scenarioMap[scenario];
                    return (_jsxs("button", { type: "button", className: `scenario-pill ${selectedScenario === scenario ? 'active' : ''}`, onClick: () => setSelectedScenario(scenario), children: [_jsx("span", { children: scenario }), _jsx("small", { children: insight ? `${Math.round(insight.confidence * 100)}%` : '—' })] }, scenario));
                }) }), _jsxs("div", { className: "scenario-controls", children: [_jsxs("label", { className: "panel-subtle", htmlFor: "scenario-horizon", children: ["Projection horizon (", horizon, " days)"] }), _jsx("input", { id: "scenario-horizon", type: "range", min: 30, max: 365, step: 15, value: horizon, onChange: (event) => setHorizon(Number(event.target.value)) })] }), selectedInsight ? (_jsxs("div", { className: "scenario-summary", children: [_jsx("div", { className: "scenario-summary-value", children: formatCurrency(selectedInsight.projectedValue) }), _jsxs("div", { className: "panel-subtle", children: ["Confidence ", Math.round(selectedInsight.confidence * 100), "%"] }), _jsx("div", { className: "scenario-summary-note", children: selectedInsight.note || 'No additional notes provided.' })] })) : (_jsx("div", { className: "panel-subtle", children: "Scenario data loading..." }))] }));
};
