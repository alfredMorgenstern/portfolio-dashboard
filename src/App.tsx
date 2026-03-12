import React, { FormEvent, useEffect, useState } from 'react';
import { PortfolioDashboard } from './components/PortfolioDashboard';
import { SpacetimeClient } from './hooks';
import { createSpacetimeClient } from './lib/spacetimeClient';
import './components/styles.css';

const defaultTenant = import.meta.env.VITE_TENANT_ID ?? 'demo-tenant';

export const App: React.FC = () => {
  const [client, setClient] = useState<SpacetimeClient | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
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

  const handleTenantSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (draftTenant.trim()) {
      setTenantId(draftTenant.trim());
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Portfolio Dashboard</h1>
          <p className="panel-subtle">Live SpacetimeDB v2 metrics, risk, and scenario planning.</p>
        </div>
        <form className="tenant-form" onSubmit={handleTenantSubmit}>
          <label className="panel-subtle" htmlFor="tenant-input">
            Tenant ID
          </label>
          <div className="tenant-input-group">
            <input
              id="tenant-input"
              type="text"
              value={draftTenant}
              onChange={(event) => setDraftTenant(event.target.value)}
              placeholder="demo-tenant"
              aria-label="Tenant identifier"
            />
            <button type="submit" disabled={draftTenant.trim() === ''}>
              Switch
            </button>
          </div>
        </form>
      </header>

      <div className="app-status">
        {status === 'loading' && <span className="status-chip status-loading">Connecting…</span>}
        {status === 'ready' && <span className="status-chip status-ready">Ready · {tenantId}</span>}
        {status === 'error' && (
          <span className="status-chip status-error">{errorMessage || 'Client error'}</span>
        )}
      </div>

      {status === 'ready' ? (
        <PortfolioDashboard client={client} tenantId={tenantId} />
      ) : (
        <div className="status-placeholder">
          <p>{errorMessage ?? 'Preparing Spacetime connection…'}</p>
        </div>
      )}
    </div>
  );
};

export default App;
