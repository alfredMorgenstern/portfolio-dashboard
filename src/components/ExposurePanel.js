import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import './styles.css';
const formatPercent = (value) => `${value.toFixed(1)}%`;
const signalColor = {
    overweight: 'var(--danger)',
    underweight: 'var(--warning)',
    neutral: 'var(--accent)',
};
const signalLabel = {
    overweight: 'Overweight',
    underweight: 'Underweight',
    neutral: 'Neutral',
};
export const ExposurePanel = ({ exposures, maxDrift }) => {
    const displayEntries = exposures.slice(0, 4);
    return (_jsxs("div", { className: "panel exposure-panel", children: [_jsxs("div", { className: "panel-header", children: [_jsxs("div", { children: [_jsx("div", { className: "panel-title", children: "Exposure Drift" }), _jsxs("div", { className: "panel-value", children: [maxDrift.toFixed(1), "%"] })] }), _jsx("div", { className: "panel-subtle", children: exposures.length ? 'Guided allocation view' : 'Waiting for exposures' })] }), _jsx("div", { className: "exposure-list", children: displayEntries.length ? (displayEntries.map((exposure) => (_jsxs("div", { className: "exposure-row", children: [_jsxs("div", { children: [_jsx("div", { className: "exposure-label", children: exposure.assetClass }), _jsxs("div", { className: "exposure-sub", children: [formatPercent(exposure.currentAllocation), " vs ", formatPercent(exposure.targetAllocation)] })] }), _jsxs("div", { className: "exposure-stack", children: [_jsxs("span", { className: `exposure-drift exposure-drift-${exposure.signal}`, children: [signalLabel[exposure.signal], " \u00B7 ", exposure.drift >= 0 ? '+' : '', exposure.drift.toFixed(1), "%"] }), _jsx("div", { className: "exposure-bar-track", "aria-hidden": "true", children: _jsx("span", { className: "exposure-bar-fill", style: {
                                            width: `${Math.min(100, Math.abs(exposure.drift) * 2)}%`,
                                            background: signalColor[exposure.signal],
                                        } }) })] })] }, exposure.assetClass)))) : (_jsx("div", { className: "panel-subtle", children: "Understanding allocation drift..." })) })] }));
};
