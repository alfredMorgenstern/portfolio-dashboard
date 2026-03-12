import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import './styles.css';
const formatCurrency = (value) => value.toLocaleString(undefined, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
export const LiquidityPanel = ({ runwayDays, averageMonthlyOutflow, cashValue }) => {
    const [monthlyContribution, setMonthlyContribution] = useState(500);
    const extraRunway = useMemo(() => {
        if (!averageMonthlyOutflow) {
            return null;
        }
        const extraDays = (monthlyContribution / averageMonthlyOutflow) * 30;
        return runwayDays !== null ? Math.round(extraDays) : Math.round((cashValue + monthlyContribution) / averageMonthlyOutflow) * 30;
    }, [averageMonthlyOutflow, monthlyContribution, runwayDays, cashValue]);
    const projectedRunway = runwayDays !== null && extraRunway !== null ? runwayDays + extraRunway : null;
    return (_jsxs("div", { className: "panel liquidity-panel", children: [_jsxs("div", { className: "panel-header", children: [_jsxs("div", { children: [_jsx("div", { className: "panel-title", children: "Liquidity runway" }), _jsx("div", { className: "panel-subtle", children: "Cash buffer & contribution impact" })] }), _jsx("div", { className: "panel-value small", children: runwayDays !== null ? `${runwayDays} days` : 'Awaiting cash data' })] }), _jsxs("div", { className: "liquidity-main", children: [_jsxs("div", { className: "liquidity-metric", children: [_jsx("span", { className: "panel-subtle", children: "Cash available" }), _jsx("strong", { children: formatCurrency(cashValue) })] }), _jsxs("div", { className: "liquidity-metric", children: [_jsx("span", { className: "panel-subtle", children: "Monthly outflow" }), _jsx("strong", { children: averageMonthlyOutflow ? formatCurrency(averageMonthlyOutflow) : '—' })] })] }), _jsxs("label", { className: "panel-subtle", htmlFor: "contribution-slider", children: ["Simulate monthly contribution (", formatCurrency(monthlyContribution), ")"] }), _jsx("input", { id: "contribution-slider", type: "range", min: 0, max: 2000, step: 50, value: monthlyContribution, onChange: (event) => setMonthlyContribution(Number(event.target.value)) }), _jsxs("div", { className: "liquidity-comparison", children: [_jsxs("div", { children: [_jsx("div", { className: "panel-subtle", children: "Projected runway" }), _jsx("div", { className: "panel-value large", children: projectedRunway !== null ? `${projectedRunway} days` : 'Awaiting data' })] }), _jsx("div", { className: "liquidity-impact", children: averageMonthlyOutflow ? (_jsxs("span", { children: [formatCurrency(monthlyContribution), " adds ~", extraRunway ?? 0, " days"] })) : (_jsx("span", { className: "panel-subtle", children: "Contributions await historical outflow" })) })] })] }));
};
