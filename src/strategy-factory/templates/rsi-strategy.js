/**
 * RSI Strategy Template
 */
module.exports = {
  name: 'rsi-strategy',
  description: 'RSI-based mean reversion strategy',
  type: 'technical-indicator',
  defaultParameters: {
    rsiPeriod: 14,
    overboughtLevel: 70,
    oversoldLevel: 30,
    stopLoss: 0.03,
    takeProfit: 0.08
  },
  parameterDefinitions: {
    rsiPeriod: { type: 'number', min: 2, max: 30, step: 1 },
    overboughtLevel: { type: 'number', min: 60, max: 90, step: 1 },
    oversoldLevel: { type: 'number', min: 10, max: 40, step: 1 },
    stopLoss: { type: 'number', min: 0.01, max: 0.1, step: 0.01 },
    takeProfit: { type: 'number', min: 0.02, max: 0.2, step: 0.01 }
  },
  logic: (marketData, parameters) => {
    const signals = [];
    // This would contain the actual RSI strategy logic
    // For now, return empty signals as placeholder
    return signals;
  }
};