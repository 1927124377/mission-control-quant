/**
 * Moving Average Crossover Strategy Template
 */
module.exports = {
  name: 'moving-average-crossover',
  description: 'Simple moving average crossover strategy',
  type: 'trend-following',
  defaultParameters: {
    fastPeriod: 12,
    slowPeriod: 26,
    stopLoss: 0.05,
    takeProfit: 0.1
  },
  parameters: {
    fastPeriod: { type: 'number', min: 2, max: 50, step: 1 },
    slowPeriod: { type: 'number', min: 10, max: 200, step: 1 },
    stopLoss: { type: 'number', min: 0.01, max: 0.2, step: 0.01 },
    takeProfit: { type: 'number', min: 0.02, max: 0.5, step: 0.01 }
  },
  riskSettings: {
    maxPositionSize: 0.1,
    maxDailyLoss: 0.02,
    correlationLimit: 0.8
  },
  logic: (marketData, parameters) => {
    // Simple MA crossover logic
    const signals = [];
    for (let i = parameters.slowPeriod; i < marketData.length; i++) {
      const fastMA = marketData.slice(i - parameters.fastPeriod + 1, i + 1)
        .reduce((sum, candle) => sum + candle.close, 0) / parameters.fastPeriod;
      const slowMA = marketData.slice(i - parameters.slowPeriod + 1, i + 1)
        .reduce((sum, candle) => sum + candle.close, 0) / parameters.slowPeriod;
      
      if (fastMA > slowMA && signals[signals.length - 1] !== 'buy') {
        signals.push('buy');
      } else if (fastMA < slowMA && signals[signals.length - 1] !== 'sell') {
        signals.push('sell');
      } else {
        signals.push('hold');
      }
    }
    return signals;
  }
};