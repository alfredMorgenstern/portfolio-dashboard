import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from 'react';
import './styles.css';
const buildPath = (points) => {
    if (!points.length) {
        return '';
    }
    const values = points.map((point) => point.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    return points
        .map((point, index) => {
        const x = (index / (points.length - 1 || 1)) * 100;
        const y = 100 - ((point.value - min) / range) * 100;
        return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
        .join(' ');
};
const buildAreaPath = (points) => {
    const path = buildPath(points);
    if (!path) {
        return '';
    }
    return `${path} L 100 100 L 0 100 Z`;
};
export const ChartPanel = ({ title, value, subtitle, trend, chartPoints, accent, }) => {
    const path = buildPath(chartPoints);
    const areaPath = buildAreaPath(chartPoints);
    const gradientId = useId();
    return (_jsxs("div", { className: "panel", children: [_jsxs("div", { className: "panel-header", children: [_jsxs("div", { children: [_jsx("div", { className: "panel-title", children: title }), _jsx("div", { className: "panel-value", children: value })] }), _jsx("div", { className: "panel-subtle", children: trend ?? subtitle })] }), _jsx("div", { className: "sparkline", "aria-label": `${title} sparkline`, children: _jsxs("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", style: { width: '100%', height: '100%' }, children: [_jsx("defs", { children: _jsxs("linearGradient", { id: gradientId, x1: "0%", y1: "0%", x2: "0%", y2: "100%", children: [_jsx("stop", { offset: "0%", stopColor: accent ?? 'var(--accent)', stopOpacity: "0.45" }), _jsx("stop", { offset: "100%", stopColor: accent ?? 'var(--accent)', stopOpacity: "0.05" })] }) }), areaPath && _jsx("path", { d: areaPath, fill: `url(#${gradientId})`, className: "sparkline-area" }), _jsx("path", { d: path, fill: "none", stroke: accent ?? 'var(--accent)', className: "sparkline-path" })] }) })] }));
};
