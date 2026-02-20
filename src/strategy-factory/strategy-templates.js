/**
 * Strategy Templates
 * Predefined strategy templates for the strategy factory
 */
const strategyTemplates = [
  {
    name: 'moving-average-crossover',
    description: 'Simple moving average crossover strategy',
    parameters: {
      fastPeriod: { default: 12, min: 5, max: 50, type: 'integer' },
      slowPeriod: { default: 26, min: 10, max: 100, type: 'integer' },
      stopLoss: { default: 0.05, min: 0.01, max: 0.2, type: 'float' },
      takeProfit: { default: 0.1, min: 0.02, max: 0.3, type: 'float' }
    },
    logic: (marketData, parameters) => {
      // Simple MA crossover logic
      const signals = [];
      for (let i = parameters.slowPeriod; i < marketData.length; i++) {
        const fastMA = marketData.slice(i - parameters.fastPeriod + 1, i + 1)
          .reduce((sum, candle) => sum + candle.close, 0) / parameters.fastPeriod;
        const slowMA = marketData.slice(i - parameters.slowPeriod + 1, i + 1)
          .reduce((sum, candle) => sum + candle.close, 0) / parameters.slowPeriod;
        
        if (i > parameters.slowPeriod) {
          const prevFastMA = marketData.slice(i - parameters.fastPeriod, i)
            .reduce((sum, candle) => sum + candle.close, 0) / parameters.fastPeriod;
          const prevSlowMA = marketData.slice(i - parameters.slowPeriod, i)
            .reduce((sum, candle) => sum + candle.close, 0) / parameters.slowPeriod;
          
          if (prevFastMA <= prevSlowMA && fastMA > slowMA) {
            signals.push({ timestamp: marketData[i].timestamp, action: 'buy', price: marketData[i].close });
          } else if (prevFastMA >= prevSlowMA && fastMA < slowMA) {
            signals.push({ timestamp: marketData[i].timestamp, action: 'sell', price: marketData[i].close });
          }
        }
      }
      return signals;
    }
  },
  {
    name: 'rsi-strategy',
    description: 'RSI-based mean reversion strategy',
    parameters: {
      rsiPeriod: { default: 14, min: 2, max: 30, type: 'integer' },
      overboughtLevel: { default: 70, min: 60, max: 90, type: 'integer' },
      oversoldLevel: { default: 30, min: 10, max: 40, type: 'integer' },
      stopLoss: { default: 0.03, min: 0.01, max: 0.2, type: 'float' },
      takeProfit: { default: 0.08, min: 0.02, max: 0.3, type: 'float' }
    },
    logic: (marketData, parameters) => {
      // RSI logic would go here
      const signals = [];
      // Placeholder implementation
      return signals;
    }
  },
  {
    name: 'bollinger-bands',
    description: 'Bollinger Bands mean reversion strategy',
    parameters: {
      bbPeriod: { default: 20, min: 10, max: 50, type: 'integer' },
      bbStdDev: { default: 2, min: 1, max: 4, type: 'float' },
      stopLoss: { default: 0.04, min: 0.01, max: 0.2, type: 'float' },
      takeProfit: { default: 0.09, min: 0.02, max: 0.3, type: 'float' }
    },
    logic: (marketData, parameters) => {
      // Bollinger Bands logic would go here
      const signals = [];
      // Placeholder implementation
      return signals;
    }
  }
];

module.exports = strategyTemplates;