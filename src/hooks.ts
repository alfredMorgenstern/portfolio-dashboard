import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertRecord,
  AlertTimelineRecord,
  ExposureRecord,
  HoldingRecord,
  ProjectionRecord,
  ProjectionInsightRecord,
  TransactionRecord,
  ValuationSnapshot,
  ValuationTrendRecord,
} from './schema';
import {
  derivePortfolioMetrics,
  emptyPortfolioState,
  PortfolioState,
  makeHoldingKey,
  makeTransactionKey,
  makeValuationKey,
  makeAlertKey,
  makeProjectionKey,
  makeExposureKey,
  makeValuationTrendKey,
  makeAlertTimelineKey,
  makeProjectionInsightKey,
} from './reducers';

export interface SpacetimeClient {
  subscribe: <T>(
    table: string,
    filter: Record<string, unknown>,
    cb: (rows: T[], meta: { updatedAt: string }) => void
  ) => () => void;
  fetch: <T>(table: string, filter: Record<string, unknown>) => Promise<T[]>;
  onReconnect: (cb: () => void) => () => void;
  close?: () => void;
}

function mergeState(base: PortfolioState, partial: Partial<PortfolioState>): PortfolioState {
  const mergeRecord = <T extends Record<string, unknown>>(baseRecord: T, addition?: T): T =>
    addition ? { ...baseRecord, ...addition } : baseRecord;

  return {
    exposures: mergeRecord(base.exposures, partial.exposures),
    holdings: mergeRecord(base.holdings, partial.holdings),
    transactions: mergeRecord(base.transactions, partial.transactions),
    valuations: mergeRecord(base.valuations, partial.valuations),
    alerts: mergeRecord(base.alerts, partial.alerts),
    projections: mergeRecord(base.projections, partial.projections),
    valuationTrends: mergeRecord(base.valuationTrends, partial.valuationTrends),
    alertTimeline: mergeRecord(base.alertTimeline, partial.alertTimeline),
    projectionInsights: mergeRecord(base.projectionInsights, partial.projectionInsights),
  };
}

const normalizeRows = <T>(rows: T[], keyFn: (entry: T) => string): Record<string, T> => {
  const record: Record<string, T> = {};
  rows.forEach((entry) => {
    record[keyFn(entry)] = entry;
  });
  return record;
};

export function usePortfolioSubscription(client: SpacetimeClient | null, tenantId: string) {
  const [state, setState] = useState<PortfolioState>(emptyPortfolioState);
  const lastUpdateRef = useRef<Record<string, string>>({});

  useEffect(() => {
    if (!client || !tenantId) {
      return;
    }

    const subscriptions = [
      client.subscribe<HoldingRecord>('holdings', { tenantId }, (rows) => {
        setState((prev) => {
          const normalized = rows.reduce<Partial<PortfolioState>>((acc, entry) => {
            const key = makeHoldingKey(entry.tenantId, entry.assetId);
            if (lastUpdateRef.current[key] === entry.lastPriceUpdatedAt) {
              return acc;
            }
            lastUpdateRef.current[key] = entry.lastPriceUpdatedAt;
            const previousHoldings = acc.holdings ?? {};
            return {
              ...acc,
              holdings: { ...previousHoldings, [key]: entry },
            };
          }, {});
          return Object.keys(normalized).length ? mergeState(prev, normalized) : prev;
        });
      }),
      client.subscribe<TransactionRecord>('transactions', { tenantId }, (rows) => {
        setState((prev) => {
          const normalized = rows.reduce<Partial<PortfolioState>>((acc, entry) => {
            const key = makeTransactionKey(entry.tenantId, entry.transactionId);
            const previousTransactions = acc.transactions ?? {};
            return {
              ...acc,
              transactions: { ...previousTransactions, [key]: entry },
            };
          }, {});
          return Object.keys(normalized).length ? mergeState(prev, normalized) : prev;
        });
      }),
      client.subscribe<ValuationSnapshot>('valuation_snapshots', { tenantId }, (rows) => {
        setState((prev) => {
          const normalized = rows.reduce<Partial<PortfolioState>>((acc, entry) => {
            const key = makeValuationKey(entry.tenantId, entry.snapshotId);
            const previousValuations = acc.valuations ?? {};
            return {
              ...acc,
              valuations: { ...previousValuations, [key]: entry },
            };
          }, {});
          return Object.keys(normalized).length ? mergeState(prev, normalized) : prev;
        });
      }),
      client.subscribe<ExposureRecord>('allocations', { tenantId }, (rows) => {
        setState((prev) => {
          const normalized = rows.reduce<Partial<PortfolioState>>((acc, entry) => {
            const key = makeExposureKey(entry.tenantId, entry.exposureId);
            const previousExposures = acc.exposures ?? {};
            return {
              ...acc,
              exposures: { ...previousExposures, [key]: entry },
            };
          }, {});
          return Object.keys(normalized).length ? mergeState(prev, normalized) : prev;
        });
      }),
      client.subscribe<AlertRecord>('alerts', { tenantId }, (rows) => {
        setState((prev) => {
          const normalized = rows.reduce<Partial<PortfolioState>>((acc, entry) => {
            const key = makeAlertKey(entry.tenantId, entry.alertId);
            const previousAlerts = acc.alerts ?? {};
            return {
              ...acc,
              alerts: { ...previousAlerts, [key]: entry },
            };
          }, {});
          return Object.keys(normalized).length ? mergeState(prev, normalized) : prev;
        });
      }),
      client.subscribe<ProjectionRecord>('projections', { tenantId }, (rows) => {
        setState((prev) => {
          const normalized = rows.reduce<Partial<PortfolioState>>((acc, entry) => {
            const key = makeProjectionKey(entry.tenantId, entry.projectionId);
            const previousProjections = acc.projections ?? {};
            return {
              ...acc,
              projections: { ...previousProjections, [key]: entry },
            };
          }, {});
          return Object.keys(normalized).length ? mergeState(prev, normalized) : prev;
        });
      }),
      client.subscribe<ValuationTrendRecord>('valuation_trends', { tenantId }, (rows) => {
        setState((prev) => {
          const normalized = rows.reduce<Partial<PortfolioState>>((acc, entry) => {
            const key = makeValuationTrendKey(entry.tenantId, entry.trendId);
            const previousTrends = acc.valuationTrends ?? {};
            return {
              ...acc,
              valuationTrends: { ...previousTrends, [key]: entry },
            };
          }, {});
          return Object.keys(normalized).length ? mergeState(prev, normalized) : prev;
        });
      }),
      client.subscribe<AlertTimelineRecord>('alert_timeline', { tenantId }, (rows) => {
        setState((prev) => {
          const normalized = rows.reduce<Partial<PortfolioState>>((acc, entry) => {
            const key = makeAlertTimelineKey(entry.tenantId, entry.timelineId);
            const previousTimeline = acc.alertTimeline ?? {};
            return {
              ...acc,
              alertTimeline: { ...previousTimeline, [key]: entry },
            };
          }, {});
          return Object.keys(normalized).length ? mergeState(prev, normalized) : prev;
        });
      }),
      client.subscribe<ProjectionInsightRecord>('projection_insights', { tenantId }, (rows) => {
        setState((prev) => {
          const normalized = rows.reduce<Partial<PortfolioState>>((acc, entry) => {
            const key = makeProjectionInsightKey(entry.tenantId, entry.insightId);
            const previousInsights = acc.projectionInsights ?? {};
            return {
              ...acc,
              projectionInsights: { ...previousInsights, [key]: entry },
            };
          }, {});
          return Object.keys(normalized).length ? mergeState(prev, normalized) : prev;
        });
      }),
    ];

    const reconnectHandler = client.onReconnect(() => {
      setState(emptyPortfolioState); // let schema watchers reload working sets after reconnect
    });

    return () => {
      subscriptions.forEach((unsubscribe) => unsubscribe());
      reconnectHandler();
    };
  }, [client, tenantId]);

  useEffect(() => {
    if (!client || !tenantId) {
      return;
    }

    let active = true;

    const hydrate = async () => {
      try {
        const [holdings, transactions, valuations, alerts, projections, exposures, valuationTrends, alertTimeline, projectionInsights] = await Promise.all([
          client.fetch<HoldingRecord>('holdings', { tenantId }).catch(() => []),
          client.fetch<TransactionRecord>('transactions', { tenantId }).catch(() => []),
          client.fetch<ValuationSnapshot>('valuation_snapshots', { tenantId }).catch(() => []),
          client.fetch<AlertRecord>('alerts', { tenantId }).catch(() => []),
          client.fetch<ProjectionRecord>('projections', { tenantId }).catch(() => []),
          client.fetch<ExposureRecord>('allocations', { tenantId }).catch(() => []),
          client.fetch<ValuationTrendRecord>('valuation_trends', { tenantId }).catch(() => []),
          client.fetch<AlertTimelineRecord>('alert_timeline', { tenantId }).catch(() => []),
          client.fetch<ProjectionInsightRecord>('projection_insights', { tenantId }).catch(() => []),
        ]);

        if (!active) {
          return;
        }

        setState((prev) =>
          mergeState(prev, {
            exposures: normalizeRows(exposures, (entry) => makeExposureKey(entry.tenantId, entry.exposureId)),
            holdings: normalizeRows(holdings, (entry) => makeHoldingKey(entry.tenantId, entry.assetId)),
            transactions: normalizeRows(transactions, (entry) => makeTransactionKey(entry.tenantId, entry.transactionId)),
            valuations: normalizeRows(valuations, (entry) => makeValuationKey(entry.tenantId, entry.snapshotId)),
            alerts: normalizeRows(alerts, (entry) => makeAlertKey(entry.tenantId, entry.alertId)),
            projections: normalizeRows(projections, (entry) => makeProjectionKey(entry.tenantId, entry.projectionId)),
            valuationTrends: normalizeRows(valuationTrends, (entry) => makeValuationTrendKey(entry.tenantId, entry.trendId)),
            alertTimeline: normalizeRows(alertTimeline, (entry) => makeAlertTimelineKey(entry.tenantId, entry.timelineId)),
            projectionInsights: normalizeRows(projectionInsights, (entry) => makeProjectionInsightKey(entry.tenantId, entry.insightId)),
          })
        );
      } catch (error) {
        console.error('portfolio hydrate failed', error);
      }
    };

    hydrate();

    return () => {
      active = false;
    };
  }, [client, tenantId]);

  const metrics = useMemo(() => derivePortfolioMetrics(state), [state]);

  const workingCharts = useMemo(() => {
    const timeline = Object.values(state.valuations)
      .sort((a, b) => (a.timestamp > b.timestamp ? 1 : -1))
      .map((snapshot) => ({
        label: new Date(snapshot.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        value: snapshot.totalPortfolioValue,
      }));
    const allocationPoints = metrics.allocationBreakdown.map((slice, index) => ({
      label: `${index + 1}. ${slice.label}`,
      value: slice.percentage,
    }));
    const projectionBreakdown = metrics.projectionScenarios;
    return {
      timeline,
      allocationPoints,
      projectionBreakdown,
      alertTimeline: metrics.alertTimeline,
      projectionTrajectory: metrics.projectionTrajectory,
    };
  }, [metrics, state.valuations]);

  const alerts = useMemo(() => Object.values(state.alerts), [state.alerts]);

  return { state, metrics, workingCharts, alerts };
}
