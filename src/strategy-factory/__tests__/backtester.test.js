/**
 * Backtester Tests
 */
const Backtester = require('../backtester');
const config = require('../../config/strategy-factory.config');

describe('Backtester', () => {
  let backtester;

  beforeEach(() => {
    backtester = new Backtester(config);
  });

  test('should run backtest on moving average crossover strategy', async () => {
    const mockStrategy = {
      id: 'ma-crossover-test',
      name: 'MA Crossover Test',
      type: 'moving-average-crossover',
      parameters: {
        fastPeriod: 12,
        slowPeriod: 26,
        stopLoss: 0.05,
        takeProfit: 0.1
      },
      metadata: {
        version: '1.0.0'
      }
    };

    const mockMarketData = Array.from({ length: 200 }, (_, i) => ({
      timestamp: Date.now() - (199 - i) * 3600000,
      open: 50000 + Math.sin(i * 0.1) * 1000,
      high: 51000 + Math.sin(i * 0.1) * 1000,
      low: 49000 + Math.sin(i * 0.1) * 1000,
      close: 50500 + Math.sin(i * 0.1) * 1000,
      volume: 1000 + Math.random() * 500
    }));

    const result = await backtester.runBacktest(mockStrategy, mockMarketData);

    expect(result).toBeDefined();
    expect(result.strategyId).toBe('ma-crossover-test');
    expect(result.totalReturn).toBeDefined();
    expect(result.sharpeRatio).toBeDefined();
    expect(result.maxDrawdown).toBeDefined();
    expect(result.trades.length).toBeGreaterThanOrEqual(0);
    expect(result.equityCurve.length).toBe(200);
  });

  test('should handle RSI strategy backtest', async () => {
    const mockStrategy = {
      id: 'rsi-strategy-test',
      name: 'RSI Strategy Test',
      type: 'rsi-strategy',
      parameters: {
        rsiPeriod: 14,
        overboughtLevel: 70,
        oversoldLevel: 30,
        stopLoss: 0.03,
        takeProfit: 0.08
      },
      metadata: {
        version: '1.0.0'
      }
    };

    const mockMarketData = Array.from({ length: 150 }, (_, i) => ({
      timestamp: Date.now() - (149 - i) * 3600000,
      open: 50000 + Math.cos(i * 0.2) * 800,
      high: 51000 + Math.cos(i * 0.2) * 800,
      low: 49000 + Math.cos(i * 0.2) * 800,
      close: 50500 + Math.cos(i * 0.2) * 800,
      volume: 1200 + Math.random() * 400
    }));

    const result = await backtester.runBacktest(mockStrategy, mockMarketData);

    expect(result).toBeDefined();
    expect(result.strategyId).toBe('rsi-strategy-test');
    expect(result.totalReturn).toBeDefined();
    expect(result.winRate).toBeDefined();
    expect(result.profitFactor).toBeDefined();
  });

  test('should validate backtest configuration', () => {
    const invalidConfig = {
      ...config,
      backtesting: {
        ...config.backtesting,
        initialCapital: -1000 // Invalid negative capital
      }
    };

    expect(() => new Backtester(invalidConfig)).toThrow('Initial capital must be positive');
  });

  test('should calculate performance metrics correctly', () => {
    const trades = [
      { pnl: 100, duration: 3600000, type: 'sell' },
      { pnl: -50, duration: 7200000, type: 'sell' },
      { pnl: 200, duration: 1800000, type: 'sell' },
      { pnl: -25, duration: 5400000, type: 'sell' }
    ];

    const equityCurve = [
      { timestamp: Date.now() - 4 * 3600000, equity: 10000 },
      { timestamp: Date.now() - 3 * 3600000, equity: 10100 },
      { timestamp: Date.now() - 2 * 3600000, equity: 10050 },
      { timestamp: Date.now() - 1 * 3600000, equity: 10250 },
      { timestamp: Date.now(), equity: 10225 }
    ];

    const metrics = backtester.calculatePerformanceMetrics(trades, equityCurve, []);

    expect(metrics.totalReturn).toBeCloseTo(2.25, 1); // 2.25% return
    expect(metrics.winRate).toBe(0.5); // 2 wins out of 4 trades
    expect(metrics.profitFactor).toBeGreaterThan(0);
    expect(metrics.avgTradeDuration).toBe(4500000); // Average of trade durations
  });
});