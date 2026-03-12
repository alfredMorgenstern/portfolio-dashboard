import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import './styles.css';
const gradientClass = (signal) => {
    switch (signal) {
        case 'overweight':
            return 'diversification-card-overweight';
        case 'underweight':
            return 'diversification-card-underweight';
        default:
            return 'diversification-card-neutral';
    }
};
export const DiversificationPanel = ({ slices, score }) => {
    const sorted = [...slices].sort((a, b) => b.allocationPct - a.allocationPct);
    return (_jsxs("div", { className: "panel diversification-panel", children: [_jsxs("div", { className: "panel-header", children: [_jsxs("div", { children: [_jsx("div", { className: "panel-title", children: "Diversification" }), _jsx("div", { className: "panel-subtle", children: "Heatmap of allocation balance" })] }), _jsxs("div", { className: "diversification-score", children: [_jsx("span", { className: "panel-subtle", children: "Score" }), _jsxs("strong", { children: [Math.round(score * 100), "%"] })] })] }), _jsx("div", { className: "diversification-grid", children: sorted.length ? (sorted.map((slice) => (_jsxs("div", { className: `diversification-card ${gradientClass(slice.signal)}`, children: [_jsxs("div", { className: "diversification-card-header", children: [_jsx("span", { className: "diversification-card-label", children: slice.assetClass }), _jsxs("span", { className: "panel-subtle", children: [slice.allocationPct.toFixed(1), "%"] })] }), _jsxs("div", { className: "diversification-card-body", children: [_jsx("div", { className: "diversification-card-bar", children: _jsx("span", { style: { width: `${Math.min(100, Math.abs(slice.drift) * 2)}%` } }) }), _jsxs("div", { className: "diversification-card-note", children: [slice.drift >= 0 ? 'Overweight' : 'Underweight', " \u00B7 Drift ", slice.drift.toFixed(1), "%"] })] })] }, slice.assetClass)))) : (_jsx("div", { className: "panel-subtle", children: "Allocation information still arriving\u2026" })) })] }));
};
