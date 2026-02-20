/**
 * Learning System Configuration
 */
const config = {
  // Machine learning models configuration
  models: {
    strategyPerformance: {
      enabled: true,
      type: 'regression',
      features: ['winRate', 'profitFactor', 'sharpeRatio', 'maxDrawdown', 'volatility'],
      target: 'futureReturns',
      retrainInterval: 86400000 // 24 hours in milliseconds
    },
    marketPrediction: {
      enabled: true,
      type: 'timeSeries',
      features: ['price', 'volume', 'volatility', 'trend'],
      target: 'priceDirection',
      retrainInterval: 3600000 // 1 hour in milliseconds
    },
    riskAssessment: {
      enabled: true,
      type: 'classification',
      features: ['correlation', 'liquidity', 'volatility', 'marketRegime'],
      target: 'riskLevel',
      retrainInterval: 172800000 // 48 hours in milliseconds
    }
  },

  // Auto-tuning configuration
  autoTune: {
    enabled: true,
    minConfidence: 0.6,
    maxAdjustmentsPerDay: 5,
    cooldownPeriod: 3600000 // 1 hour between adjustments
  },

  // Performance thresholds for triggering tuning
  thresholds: {
    maxDrawdown: 0.1,        // 10% maximum drawdown
    minWinRate: 0.45,        // 45% minimum win rate
    minProfitFactor: 1.5,    // 1.5 minimum profit factor
    minSharpeRatio: 1.0      // 1.0 minimum Sharpe ratio
  },

  // Knowledge base settings
  knowledgeBase: {
    retentionPeriod: 2592000000, // 30 days in milliseconds
    maxEntries: 10000,
    autoPrune: true
  },

  // Data quality requirements
  dataQuality: {
    minDataPoints: 100,
    maxMissingData: 0.1,     // 10% maximum missing data
    minTimeSpan: 604800000   // 7 days minimum time span
  }
};

module.exports = config;