// Spacetime schema definitions for the portfolio dashboard.
// Each table pairs a strong TypeScript DTO with explicit indexes so subscriptions stay narrow.
// Fields that are frequently queried (tenantId, assetId, alertLevel) are indexed to keep real-time sync efficient.
export const holdingsTable = {
    name: 'holdings',
    primaryKey: ['tenantId', 'assetId'],
    fields: {
        tenantId: 'string',
        assetId: 'string',
        label: 'string',
        assetClass: 'string',
        quantity: 'number',
        averageCost: 'number',
        currentPrice: 'number',
        currency: 'string',
        targetAllocation: 'number',
        lastPriceUpdatedAt: 'string',
    },
    indexes: [
        { columns: ['tenantId', 'assetId'], unique: true },
        { columns: ['tenantId', 'assetClass'] },
    ],
};
export const transactionsTable = {
    name: 'transactions',
    primaryKey: ['tenantId', 'transactionId'],
    fields: {
        tenantId: 'string',
        transactionId: 'string',
        assetId: 'string',
        type: 'string',
        quantity: 'number',
        price: 'number',
        fee: 'number',
        executedAt: 'string',
        settledAt: 'string',
        note: 'string',
    },
    indexes: [
        { columns: ['tenantId', 'transactionId'], unique: true },
        { columns: ['tenantId', 'assetId'] },
        { columns: ['tenantId', 'executedAt'] },
    ],
};
export const valuationsTable = {
    name: 'valuation_snapshots',
    primaryKey: ['tenantId', 'snapshotId'],
    fields: {
        tenantId: 'string',
        snapshotId: 'string',
        timestamp: 'string',
        totalPortfolioValue: 'number',
        cashValue: 'number',
        investedValue: 'number',
        unrealizedPnl: 'number',
        realizedPnl: 'number',
        riskScore: 'number',
    },
    indexes: [
        { columns: ['tenantId', 'timestamp'] },
        { columns: ['tenantId', 'riskScore'] },
    ],
};
export const alertsTable = {
    name: 'alerts',
    primaryKey: ['tenantId', 'alertId'],
    fields: {
        tenantId: 'string',
        alertId: 'string',
        triggeredAt: 'string',
        severity: 'string',
        message: 'string',
        resolvedAt: 'string',
        source: 'string',
    },
    indexes: [
        { columns: ['tenantId', 'severity'] },
        { columns: ['tenantId', 'resolvedAt'] },
    ],
};
export const alertRulesTable = {
    name: 'alert_rules',
    primaryKey: ['tenantId', 'ruleId'],
    fields: {
        tenantId: 'string',
        ruleId: 'string',
        metric: 'string',
        assetId: 'string',
        threshold: 'number',
        severity: 'string',
        enabled: 'boolean',
        lastTriggeredAt: 'string',
        note: 'string',
    },
    indexes: [
        { columns: ['tenantId', 'metric'] },
        { columns: ['tenantId', 'enabled'] },
    ],
};
export const exposuresTable = {
    name: 'allocations',
    primaryKey: ['tenantId', 'exposureId'],
    fields: {
        tenantId: 'string',
        exposureId: 'string',
        assetClass: 'string',
        currentAllocation: 'number',
        targetAllocation: 'number',
        drift: 'number',
        signal: 'string',
        lastUpdatedAt: 'string',
    },
    indexes: [
        { columns: ['tenantId', 'assetClass'], unique: true },
        { columns: ['tenantId', 'signal'] },
        { columns: ['tenantId', 'drift'] },
    ],
};
export const valuationTrendsTable = {
    name: 'valuation_trends',
    primaryKey: ['tenantId', 'trendId'],
    fields: {
        tenantId: 'string',
        trendId: 'string',
        horizon: 'string',
        referenceAt: 'string',
        totalValue: 'number',
        investedValue: 'number',
        riskScore: 'number',
        driftScore: 'number',
    },
    indexes: [
        { columns: ['tenantId', 'horizon'] },
        { columns: ['tenantId', 'referenceAt'] },
    ],
};
export const alertTimelineTable = {
    name: 'alert_timeline',
    primaryKey: ['tenantId', 'timelineId'],
    fields: {
        tenantId: 'string',
        timelineId: 'string',
        bucketStart: 'string',
        severity: 'string',
        count: 'number',
        updatedAt: 'string',
    },
    indexes: [
        { columns: ['tenantId', 'bucketStart'] },
        { columns: ['tenantId', 'severity'] },
    ],
};
export const projectionInsightsTable = {
    name: 'projection_insights',
    primaryKey: ['tenantId', 'insightId'],
    fields: {
        tenantId: 'string',
        insightId: 'string',
        scenario: 'string',
        horizonDays: 'number',
        projectedValue: 'number',
        confidenceScore: 'number',
        updatedAt: 'string',
    },
    indexes: [
        { columns: ['tenantId', 'scenario'] },
        { columns: ['tenantId', 'horizonDays'] },
        { columns: ['tenantId', 'confidenceScore'] },
    ],
};
export const projectionsTable = {
    name: 'projections',
    primaryKey: ['tenantId', 'projectionId'],
    fields: {
        tenantId: 'string',
        projectionId: 'string',
        createdAt: 'string',
        horizonDays: 'number',
        projectedValue: 'number',
        scenario: 'string',
        note: 'string',
    },
    indexes: [
        { columns: ['tenantId', 'horizonDays'] },
        { columns: ['tenantId', 'scenario'] },
    ],
};
export const portfolioSchemaDefinitions = {
    holdings: holdingsTable,
    transactions: transactionsTable,
    valuations: valuationsTable,
    alerts: alertsTable,
    projections: projectionsTable,
    alert_rules: alertRulesTable,
    allocations: exposuresTable,
    valuation_trends: valuationTrendsTable,
    alert_timeline: alertTimelineTable,
    projection_insights: projectionInsightsTable,
};
export const derivedWorkingSets = {
    riskMomentum: {
        name: 'risk_momentum',
        selector: (snapshot) => snapshot.riskScore,
        indexes: [['tenantId', 'timestamp'], ['tenantId', 'riskScore']],
    },
    projectionMomentum: {
        name: 'projection_momentum',
        selector: (projection) => projection.projectedValue,
        indexes: [['tenantId', 'scenario'], ['tenantId', 'horizonDays']],
    },
    monthlyInvestments: {
        name: 'monthly_investments',
        selector: (tx) => tx.type === 'buy',
        indexes: [['tenantId', 'executedAt']],
    },
    allocationPressure: {
        name: 'allocation_pressure',
        selector: (holding) => Math.abs(holding.targetAllocation - holding.quantity) > 0.05,
        indexes: [['tenantId', 'assetClass']],
    },
    alertTimeline: {
        name: 'alert_timeline',
        selector: (alert) => ({ bucket: alert.triggeredAt.slice(0, 10), severity: alert.severity }),
        indexes: [['tenantId', 'severity'], ['tenantId', 'triggeredAt']],
    },
    projectionConfidence: {
        name: 'projection_confidence',
        selector: (projection) => ({ scenario: projection.scenario, horizon: projection.horizonDays }),
        indexes: [['tenantId', 'scenario'], ['tenantId', 'horizonDays']],
    },
};
