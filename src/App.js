import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { PortfolioDashboard } from './components/PortfolioDashboard';
import { createSpacetimeClient } from './lib/spacetimeClient';
import './components/styles.css';
const defaultTenant = import.meta.env.VITE_TENANT_ID ?? 'demo-tenant';
export const App = () => {
    const [client, setClient] = useState(null);
    const [status, setStatus] = useState('loading');
    const [errorMessage, setErrorMessage] = useState(null);
    const [tenantId, setTenantId] = useState(defaultTenant);
    const [draftTenant, setDraftTenant] = useState(defaultTenant);
    useEffect(() => {
        const apiUrl = import.meta.env.VITE_SPACETIME_API_URL;
        const wsUrl = import.meta.env.VITE_SPACETIME_WS_URL;
        if (!apiUrl || !wsUrl) {
            setStatus('error');
            setErrorMessage('VITE_SPACETIME_API_URL and VITE_SPACETIME_WS_URL must be set to initialize the client.');
            return;
        }
        setStatus('loading');
        const instance = createSpacetimeClient({ apiUrl, wsUrl });
        setClient(instance);
        setStatus('ready');
        return () => {
            instance.close?.();
        };
    }, []);
    const handleTenantSubmit = (event) => {
        event.preventDefault();
        if (draftTenant.trim()) {
            setTenantId(draftTenant.trim());
        }
    };
    return (_jsxs("div", { className: "app-shell", children: [_jsxs("header", { className: "app-header", children: [_jsxs("div", { children: [_jsx("h1", { children: "Portfolio Dashboard" }), _jsx("p", { className: "panel-subtle", children: "Live SpacetimeDB v2 metrics, risk, and scenario planning." })] }), _jsxs("form", { className: "tenant-form", onSubmit: handleTenantSubmit, children: [_jsx("label", { className: "panel-subtle", htmlFor: "tenant-input", children: "Tenant ID" }), _jsxs("div", { className: "tenant-input-group", children: [_jsx("input", { id: "tenant-input", type: "text", value: draftTenant, onChange: (event) => setDraftTenant(event.target.value), placeholder: "demo-tenant", "aria-label": "Tenant identifier" }), _jsx("button", { type: "submit", disabled: draftTenant.trim() === '', children: "Switch" })] })] })] }), _jsxs("div", { className: "app-status", children: [status === 'loading' && _jsx("span", { className: "status-chip status-loading", children: "Connecting\u2026" }), status === 'ready' && _jsxs("span", { className: "status-chip status-ready", children: ["Ready \u00B7 ", tenantId] }), status === 'error' && (_jsx("span", { className: "status-chip status-error", children: errorMessage || 'Client error' }))] }), status === 'ready' ? (_jsx(PortfolioDashboard, { client: client, tenantId: tenantId })) : (_jsx("div", { className: "status-placeholder", children: _jsx("p", { children: errorMessage ?? 'Preparing Spacetime connection…' }) }))] }));
};
export default App;
