import {
  AlertRecord,
  AlertSeverity,
  AlertTimelineRecord,
  AssetClass,
  AssetCurrency,
  ExposureRecord,
  ExposureSignal,
  HoldingRecord,
  ProjectionInsightRecord,
  ProjectionRecord,
  TransactionRecord,
  ValuationSnapshot,
  ValuationTrendRecord,
} from './schema';

export interface PortfolioState {
  exposures: Record<string, ExposureRecord>;
  holdings: Record<string, HoldingRecord>;
  transactions: Record<string, TransactionRecord>;
  valuations: Record<string, ValuationSnapshot>;
  alerts: Record<string, AlertRecord>;
  projections: Record<string, ProjectionRecord>;
  valuationTrends: Record<string, ValuationTrendRecord>;
  alertTimeline: Record<string, AlertTimelineRecord>;
  projectionInsights: Record<string, ProjectionInsightRecord>;
}

export const emptyPortfolioState: PortfolioState = {
  exposures: {},
  holdings: {},
  transactions: {},
  valuations: {},
  alerts: {},
  projections: {},
  valuationTrends: {},
  alertTimeline: {},
  projectionInsights: {},
};

export const makeHoldingKey = (tenantId: string, assetId: string) => `${tenantId}:${assetId}`;
export const makeTransactionKey = (tenantId: string, transactionId: string) => `${tenantId}:${transactionId}`;
export const makeValuationKey = (tenantId: string, snapshotId: string) => `${tenantId}:${snapshotId}`;
export const makeAlertKey = (tenantId: string, alertId: string) => `${tenantId}:${alertId}`;
export const makeProjectionKey = (tenantId: string, projectionId: string) => `${tenantId}:${projectionId}`;
export const makeExposureKey = (tenantId: string, exposureId: string) => `${tenantId}:${exposureId}`;
export const makeValuationTrendKey = (tenantId: string, trendId: string) => `${tenantId}:${trendId}`;
export const makeAlertTimelineKey = (tenantId: string, timelineId: string) => `${tenantId}:${timelineId}`;
export const makeProjectionInsightKey = (tenantId: string, insightId: string) => `${tenantId}:${insightId}`;

export interface AllocationSlice {
  label: string;
  percentage: number;
  assetClass: AssetClass;
}

export interface ExposureInsight {
  assetClass: AssetClass;
  currentAllocation: number;
  targetAllocation: number;
  drift: number;
  signal: ExposureSignal;
  lastUpdatedAt: string;
}

export interface PositionRow {
  assetId: string;
  label: string;
  quantity: number;
  currentPrice: number;
  currentValue: number;
  averageCost: number;
  unrealizedPnl: number;
  currency: AssetCurrency;
  lastUpdatedAt: string;
}

export interface RebalanceOpportunity {
  assetClass: AssetClass;
  currentAllocation: number;
  targetAllocation: number;
  drift: number;
  signal: ExposureSignal;
  suggestion: string;
  lastUpdatedAt: string;
}

export interface ScenarioInsight {
  scenario: ProjectionRecord['scenario'];
  horizonDays: number;
  projectedValue: number;
  confidence: number;
  note?: string;
}

export interface DiversificationSlice {
  assetClass: AssetClass;
  allocationPct: number;
  targetAllocation: number;
  drift: number;
  signal: ExposureSignal;
  lastUpdatedAt: string;
}

export type RiskConfidenceLabel = 'steady' | 'monitoring' | 'critical';

export interface AlertTimelinePoint {
  bucket: string;
  counts: Record<AlertSeverity, number>;
  total: number;
}

export interface ProjectionTrajectoryPoint {
  horizonDays: number;
  scenario: ProjectionRecord['scenario'];
  projectedValue: number;
  confidence: number;
}

export const valuationHorizons: ValuationTrendRecord['horizon'][] = ['week', 'month', 'quarter'];

export interface PortfolioMetrics {
  latestSnapshot?: ValuationSnapshot;
  totalValue: number;
  cashValue: number;
  investedValue: number;
  riskScore: number;
  riskGuidance: 'calm' | 'watch' | 'heightened';
  riskConfidenceScore: number;
  riskConfidenceLabel: RiskConfidenceLabel;
  allocationBreakdown: AllocationSlice[];
  alertSeverityCounts: Record<AlertSeverity, number>;
  alertTimeline: AlertTimelinePoint[];
  alertTimelineRecords: AlertTimelineRecord[];
  projectionScenarios: Record<string, number>;
  projectionTrajectory: ProjectionTrajectoryPoint[];
  exposureInsights: ExposureInsight[];
  maxDrift: number;
  valuationMomentum: Record<ValuationTrendRecord['horizon'], { change: number; changePct: number; label: string; toValue: number }>;
  projectionConfidenceInsights: ProjectionInsightRecord[];
  positionRows: PositionRow[];
  rebalanceOpportunities: RebalanceOpportunity[];
  averageMonthlyOutflow: number;
  liquidityRunwayDays: number | null;
  diversificationScore: number;
  diversificationSlices: DiversificationSlice[];
  scenarioInsights: ScenarioInsight[];
}

const buildAlertTimeline = (alerts: AlertRecord[]): AlertTimelinePoint[] => {
  const buckets = new Map<string, Record<AlertSeverity, number>>();
  alerts.forEach((alert) => {
    const bucket = alert.triggeredAt.slice(0, 10);
    let counts = buckets.get(bucket);
    if (!counts) {
      counts = { info: 0, warning: 0, critical: 0 };
      buckets.set(bucket, counts);
    }
    counts[alert.severity] += 1;
  });

  return Array.from(buckets.entries())
    .map(([bucket, counts]) => ({
      bucket,
      counts,
      total: counts.info + counts.warning + counts.critical,
    }))
    .sort((a, b) => a.bucket.localeCompare(b.bucket))
    .slice(-6);
};

const buildProjectionTrajectory = (
  projections: ProjectionRecord[],
  baseValue: number
): ProjectionTrajectoryPoint[] => {
  if (!projections.length) {
    return [];
  }

  return [...projections]
    .sort((a, b) => a.horizonDays - b.horizonDays)
    .map((projection) => ({
      horizonDays: projection.horizonDays,
      scenario: projection.scenario,
      projectedValue: projection.projectedValue,
      confidence: baseValue ? Math.min(1, projection.projectedValue / baseValue) : 0,
    }));
};

const calculateRiskConfidence = (riskScore: number, maxDrift: number): { score: number; label: RiskConfidenceLabel } => {
  const driftPenalty = Math.min(60, maxDrift * 1.1);
  const centerPenalty = Math.abs(riskScore - 50) * 0.9;
  const raw = 100 - driftPenalty - centerPenalty;
  const score = Math.max(0, Math.min(100, Math.round(raw)));
  const label: RiskConfidenceLabel = score > 70 ? 'steady' : score > 45 ? 'monitoring' : 'critical';
  return { score, label };
};

const buildValuationMomentum = (records: ValuationTrendRecord[]) => {
  const grouped = records.reduce<Record<string, ValuationTrendRecord[]>>((acc, record) => {
    const horizon = record.horizon;
    acc[horizon] = acc[horizon] ?? [];
    acc[horizon].push(record);
    return acc;
  }, {});

  const result: PortfolioMetrics['valuationMomentum'] = {} as PortfolioMetrics['valuationMomentum'];

  valuationHorizons.forEach((horizon) => {
    const entries = (grouped[horizon] ?? []).sort((a, b) => a.referenceAt.localeCompare(b.referenceAt));
    if (!entries.length) {
      result[horizon] = { change: 0, changePct: 0, label: 'Awaiting data', toValue: 0 };
      return;
    }
    const latest = entries[entries.length - 1];
    const previous = entries.length > 1 ? entries[entries.length - 2] : undefined;
    const change = previous ? latest.totalValue - previous.totalValue : 0;
    const changePct = previous && previous.totalValue ? (change / previous.totalValue) * 100 : 0;
    const direction = change >= 0 ? '+' : '';
    const label = previous
      ? `${direction}${changePct.toFixed(1)}% vs ${new Date(previous.referenceAt).toLocaleDateString(undefined, {
          month: 'short',
        })}`
      : 'Establishing baseline';
    result[horizon] = {
      change,
      changePct: Number(changePct.toFixed(2)),
      label,
      toValue: latest.totalValue,
    };
  });

  return result;
};

export function derivePortfolioMetrics(state: PortfolioState): PortfolioMetrics {
  const holdings = Object.values(state.holdings);
  const valuations = Object.values(state.valuations);
  const alerts = Object.values(state.alerts);
  const projections = Object.values(state.projections);
  const exposures = Object.values(state.exposures);
  const transactions = Object.values(state.transactions);

  const sortedSnapshots = [...valuations].sort((a, b) => (a.timestamp > b.timestamp ? -1 : 1));
  const latestSnapshot = sortedSnapshots[0];

  const defaultHoldingValue = holdings.reduce((agg, holding) => agg + holding.quantity * holding.currentPrice, 0);
  const totalValue = latestSnapshot?.totalPortfolioValue ?? defaultHoldingValue;
  const cashValue = latestSnapshot?.cashValue ?? 0;
  const investedValue = latestSnapshot?.investedValue ?? 0;
  const riskScore = latestSnapshot?.riskScore ?? 0;

  const riskGuidance: PortfolioMetrics['riskGuidance'] = riskScore >= 70 ? 'heightened' : riskScore >= 40 ? 'watch' : 'calm';

  const allocationBaseline = defaultHoldingValue || 1;
  const allocationBreakdown = holdings
    .map<AllocationSlice>((holding) => ({
      label: holding.label,
      assetClass: holding.assetClass,
      percentage: Number(((holding.quantity * holding.currentPrice) / allocationBaseline) * 100),
    }))
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 6);

  const alertSeverityCounts: Record<AlertSeverity, number> = { info: 0, warning: 0, critical: 0 };
  alerts.forEach((alert) => {
    alertSeverityCounts[alert.severity] = (alertSeverityCounts[alert.severity] ?? 0) + 1;
  });

  const projectionScenarios: Record<string, number> = {};
  projections.forEach((projection) => {
    projectionScenarios[projection.scenario] = (projectionScenarios[projection.scenario] ?? 0) + projection.projectedValue;
  });

  const determineSignal = (drift: number): ExposureSignal =>
    drift > 2 ? 'overweight' : drift < -2 ? 'underweight' : 'neutral';

  const inferExposuresFromHoldings = (): ExposureInsight[] => {
    if (!holdings.length) {
      return [];
    }
    const summary = new Map<AssetClass, { current: number; target: number; lastUpdatedAt?: string }>();
    holdings.forEach((holding) => {
      const value = holding.quantity * holding.currentPrice;
      const entry = summary.get(holding.assetClass) ?? {
        current: 0,
        target: 0,
        lastUpdatedAt: holding.lastPriceUpdatedAt,
      };
      entry.current += value;
      entry.target += holding.targetAllocation;
      if (holding.lastPriceUpdatedAt && (!entry.lastUpdatedAt || holding.lastPriceUpdatedAt > entry.lastUpdatedAt)) {
        entry.lastUpdatedAt = holding.lastPriceUpdatedAt;
      }
      summary.set(holding.assetClass, entry);
    });
    const totalTarget = Array.from(summary.values()).reduce((sum, entry) => sum + entry.target, 0);
    if (!summary.size) {
      return [];
    }
    return Array.from(summary.entries()).map(([assetClass, stats]) => {
      const currentAllocation = (stats.current / allocationBaseline) * 100;
      const targetAllocation = totalTarget > 0 ? (stats.target / totalTarget) * 100 : currentAllocation;
      const drift = currentAllocation - targetAllocation;
      return {
        assetClass,
        currentAllocation,
        targetAllocation,
        drift,
        signal: determineSignal(drift),
        lastUpdatedAt: stats.lastUpdatedAt ?? new Date().toISOString(),
      };
    });
  };

  const sourceExposures: ExposureInsight[] =
    exposures.length > 0
      ? exposures.map((entry) => ({
          assetClass: entry.assetClass,
          currentAllocation: entry.currentAllocation,
          targetAllocation: entry.targetAllocation,
          drift: entry.drift,
          signal: entry.signal,
          lastUpdatedAt: entry.lastUpdatedAt,
        }))
      : inferExposuresFromHoldings();

  const exposureInsights = [...sourceExposures].sort((a, b) => Math.abs(b.drift) - Math.abs(a.drift));
  const maxDrift = exposureInsights.reduce((max, insight) => Math.max(max, Math.abs(insight.drift)), 0);
  const projectionBaseValue = (latestSnapshot?.totalPortfolioValue ?? totalValue) || 1;
  const alertTimeline = buildAlertTimeline(alerts);
  const projectionTrajectory = buildProjectionTrajectory(projections, projectionBaseValue);
  const { score: riskConfidenceScore, label: riskConfidenceLabel } = calculateRiskConfidence(riskScore, maxDrift);
  const valuationMomentum = buildValuationMomentum(Object.values(state.valuationTrends));
  const projectionConfidenceInsights = Object.values(state.projectionInsights)
    .sort((a, b) => b.confidenceScore - a.confidenceScore)
    .slice(0, 6);
  const alertTimelineRecords = Object.values(state.alertTimeline).sort((a, b) => a.bucketStart.localeCompare(b.bucketStart));

  const now = Date.now();
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
  const recentBuys = transactions.filter((tx) => {
    if (!tx.executedAt) {
      return false;
    }
    const executed = Date.parse(tx.executedAt);
    if (Number.isNaN(executed)) {
      return false;
    }
    return tx.type === 'buy' && now - executed <= thirtyDaysMs;
  });
  const averageMonthlyOutflow = recentBuys.reduce((sum, tx) => sum + tx.price * tx.quantity + tx.fee, 0);
  const liquidityRunwayDays = averageMonthlyOutflow > 0 ? Math.round((cashValue * 30) / averageMonthlyOutflow) : null;

  const positionRows: PositionRow[] = holdings
    .filter((holding) => holding.quantity !== 0)
    .map((holding) => {
      const currentValue = holding.quantity * holding.currentPrice;
      const unrealizedPnl = (holding.currentPrice - holding.averageCost) * holding.quantity;
      return {
        assetId: holding.assetId,
        label: holding.label,
        quantity: holding.quantity,
        currentPrice: holding.currentPrice,
        currentValue,
        averageCost: holding.averageCost,
        unrealizedPnl,
        currency: holding.currency,
        lastUpdatedAt: holding.lastPriceUpdatedAt,
      };
    })
    .sort((a, b) => b.currentValue - a.currentValue);

  const diversificationSlices: DiversificationSlice[] = sourceExposures.map((exposure) => ({
    assetClass: exposure.assetClass,
    allocationPct: exposure.currentAllocation,
    targetAllocation: exposure.targetAllocation,
    drift: exposure.drift,
    signal: exposure.signal,
    lastUpdatedAt: exposure.lastUpdatedAt,
  }));

  const diversificationShares = sourceExposures.reduce((acc, exposure) => {
    const share = Math.max(0, Math.min(1, exposure.currentAllocation / 100));
    return acc + share * share;
  }, 0);
  const diversificationScore = Math.max(0, Math.min(1, 1 - diversificationShares));

  const rebalanceOpportunities = [...sourceExposures]
    .sort((a, b) => Math.abs(b.drift) - Math.abs(a.drift))
    .map((exposure) => {
      const suggestion =
        Math.abs(exposure.drift) < 0.35
          ? 'Within tolerance'
          : exposure.drift > 0
          ? `Trim ${exposure.drift.toFixed(1)}%`
          : `Raise ${Math.abs(exposure.drift).toFixed(1)}%`;
      return {
        assetClass: exposure.assetClass,
        currentAllocation: exposure.currentAllocation,
        targetAllocation: exposure.targetAllocation,
        drift: exposure.drift,
        signal: exposure.signal,
        suggestion,
        lastUpdatedAt: exposure.lastUpdatedAt,
      };
    });

  const scenarioInsights: ScenarioInsight[] = Object.values(state.projectionInsights)
    .sort((a, b) => b.confidenceScore - a.confidenceScore)
    .slice(0, 6)
    .map((insight) => ({
      scenario: insight.scenario,
      horizonDays: insight.horizonDays,
      projectedValue: insight.projectedValue,
      confidence: insight.confidenceScore,
      note: insight.note,
    }));

  return {
    latestSnapshot,
    totalValue,
    cashValue,
    investedValue,
    riskScore,
    riskGuidance,
    riskConfidenceScore,
    riskConfidenceLabel,
    allocationBreakdown,
    alertSeverityCounts,
    alertTimeline,
    alertTimelineRecords,
    projectionScenarios,
    projectionTrajectory,
    exposureInsights,
    maxDrift,
    valuationMomentum,
    projectionConfidenceInsights,
    positionRows,
    rebalanceOpportunities,
    averageMonthlyOutflow,
    liquidityRunwayDays,
    diversificationScore,
    diversificationSlices,
    scenarioInsights,
  };
}

// Keep reducers pure, idempotent, and batch-friendly. They only mutate slices they own.
export function applyTransaction(
  state: PortfolioState,
  transaction: TransactionRecord,
  holdingOverride?: Partial<HoldingRecord>
): PortfolioState {
  const transactionKey = makeTransactionKey(transaction.tenantId, transaction.transactionId);
  if (state.transactions[transactionKey]) {
    return state; // idempotent: ignore duplicates
  }

  const updatedState: PortfolioState = {
    ...state,
    transactions: { ...state.transactions, [transactionKey]: transaction },
  };

  const holdingKey = makeHoldingKey(transaction.tenantId, transaction.assetId);
  const prevHolding = state.holdings[holdingKey];
  const quantityDelta = transaction.type === 'sell' ? -transaction.quantity : transaction.quantity;
  const updatedHolding: HoldingRecord = {
    tenantId: transaction.tenantId,
    assetId: transaction.assetId,
    label: prevHolding?.label ?? holdingOverride?.label ?? transaction.assetId,
    assetClass: prevHolding?.assetClass ?? 'equity',
    quantity: (prevHolding?.quantity ?? 0) + quantityDelta,
    averageCost: calculateAverageCost(prevHolding, transaction),
    currentPrice: prevHolding?.currentPrice ?? transaction.price,
    currency: prevHolding?.currency ?? 'EUR',
    targetAllocation: prevHolding?.targetAllocation ?? 0,
    lastPriceUpdatedAt: prevHolding?.lastPriceUpdatedAt ?? transaction.executedAt,
  };

  updatedState.holdings = {
    ...state.holdings,
    [holdingKey]: updatedHolding,
  };

  return updatedState;
}

function calculateAverageCost(prevHolding: HoldingRecord | undefined, transaction: TransactionRecord) {
  if (transaction.type === 'sell') {
    return prevHolding?.averageCost ?? transaction.price;
  }

  if (!prevHolding || prevHolding.quantity === 0) {
    return transaction.price;
  }

  const totalCost = prevHolding.quantity * prevHolding.averageCost + transaction.quantity * transaction.price;
  const totalQuantity = prevHolding.quantity + transaction.quantity;
  if (totalQuantity === 0) {
    return 0;
  }

  return totalCost / totalQuantity;
}

export function applyPriceUpdate(
  state: PortfolioState,
  holding: HoldingRecord,
  updatedPrice: number,
  timestamp: string
): PortfolioState {
  const key = makeHoldingKey(holding.tenantId, holding.assetId);
  const existing = state.holdings[key];
  if (!existing) {
    return state;
  }
  if (existing.currentPrice === updatedPrice && existing.lastPriceUpdatedAt >= timestamp) {
    return state; // avoid regressions
  }

  return {
    ...state,
    holdings: {
      ...state.holdings,
      [key]: { ...existing, currentPrice: updatedPrice, lastPriceUpdatedAt: timestamp },
    },
  };
}

export function recordValuationSnapshot(
  state: PortfolioState,
  snapshot: ValuationSnapshot
): PortfolioState {
  const key = makeValuationKey(snapshot.tenantId, snapshot.snapshotId);
  return {
    ...state,
    valuations: { ...state.valuations, [key]: snapshot },
  };
}

export function triggerAlert(state: PortfolioState, alert: AlertRecord): PortfolioState {
  const key = makeAlertKey(alert.tenantId, alert.alertId);
  const existing = state.alerts[key];
  if (existing && existing.resolvedAt && !alert.resolvedAt) {
    // avoid re-triggering resolved alerts
    return state;
  }
  return {
    ...state,
    alerts: { ...state.alerts, [key]: { ...existing, ...alert } },
  };
}

export function upsertProjection(state: PortfolioState, projection: ProjectionRecord): PortfolioState {
  const key = makeProjectionKey(projection.tenantId, projection.projectionId);
  return {
    ...state,
    projections: { ...state.projections, [key]: projection },
  };
}

export function upsertExposure(state: PortfolioState, exposure: ExposureRecord): PortfolioState {
  const key = makeExposureKey(exposure.tenantId, exposure.exposureId);
  return {
    ...state,
    exposures: { ...state.exposures, [key]: exposure },
  };
}

export function mergeSnapshotData(
  state: PortfolioState,
  snapshots: ValuationSnapshot[]
): PortfolioState {
  const valuations = { ...state.valuations };
  snapshots.forEach((snapshot) => {
    const key = makeValuationKey(snapshot.tenantId, snapshot.snapshotId);
    valuations[key] = snapshot;
  });
  return { ...state, valuations };
}

export function upsertValuationTrend(state: PortfolioState, trend: ValuationTrendRecord): PortfolioState {
  const key = makeValuationTrendKey(trend.tenantId, trend.trendId);
  return {
    ...state,
    valuationTrends: { ...state.valuationTrends, [key]: trend },
  };
}

export function recordAlertTimeline(state: PortfolioState, record: AlertTimelineRecord): PortfolioState {
  const key = makeAlertTimelineKey(record.tenantId, record.timelineId);
  return {
    ...state,
    alertTimeline: { ...state.alertTimeline, [key]: record },
  };
}

export function upsertProjectionInsight(
  state: PortfolioState,
  insight: ProjectionInsightRecord
): PortfolioState {
  const key = makeProjectionInsightKey(insight.tenantId, insight.insightId);
  return {
    ...state,
    projectionInsights: { ...state.projectionInsights, [key]: insight },
  };
}
