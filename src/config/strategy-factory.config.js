/**
 * Strategy Factory Configuration
 */
const config = {
  // Strategy templates
  templates: {
    movingAverageCrossover: {
      enabled: true,
      defaultParameters: {
        fastPeriod: 12,
        slowPeriod: 26,
        stopLoss: 0.05,
        takeProfit: 0.1
      }
    },
    rsiStrategy: {
      enabled: true,
      defaultParameters: {
        rsiPeriod: 14,
        overboughtLevel: 70,
        oversoldLevel: 30,
        stopLoss: 0.03,
        takeProfit: 0.08
      }
    },
    bollingerBands: {
      enabled: true,
      defaultParameters: {
        bbPeriod: 20,
        bbStdDev: 2,
        stopLoss: 0.04,
        takeProfit: 0.12
      }
    }
  },

  // Default risk settings
  defaultRiskSettings: {
    maxPositionSize: 0.1,
    maxDailyLoss: 0.02,
    correlationLimit: 0.8,
    stopLossPercentage: 5,
    takeProfitPercentage: 10
  },

  // Optimization settings
  optimization: {
    gridSearch: {
      maxCombinations: 1000
    },
    randomSearch: {
      iterations: 100
    },
    geneticAlgorithm: {
      populationSize: 50,
      generations: 20,
      mutationRate: 0.1
    }
  },

  // Backtesting settings
  backtesting: {
    initialCapital: 10000,
    commission: 0.001, // 0.1%
    slippage: 0.0005, // 0.05%
    riskFreeRate: 0.02, // 2% annual
    benchmarkSymbol: 'BTC/USDT'
  }
};

module.exports = config;