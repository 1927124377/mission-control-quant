/**
 * Strategy Optimizer Tests
 */
const StrategyOptimizer = require('../strategy-optimizer');
const config = require('../../config/strategy-factory.config');

describe('StrategyOptimizer', () => {
  let optimizer;

  beforeEach(() => {
    optimizer = new StrategyOptimizer(config);
  });

  test('should optimize strategy using grid search', async () => {
    const mockStrategy = {
      id: 'test-strategy',
      name: 'Test Strategy',
      type: 'moving-average-crossover',
      parameters: {
        smaPeriod: 20,
        emaPeriod: 12,
        stopLoss: 0.05
      },
      metadata: {
        version: '1.0.0'
      }
    };

    const mockMarketData = Array.from({ length: 100 }, (_, i) => ({
      timestamp: Date.now() - i * 3600000,
      open: 50000 + i * 10,
      high: 51000 + i * 10,
      low: 49000 + i * 10,
      close: 50500 + i * 10,
      volume: 1000
    }));

    const optimizedStrategy = await optimizer.optimize(
      mockStrategy, 
      mockMarketData, 
      'gridSearch'
    );

    expect(optimizedStrategy).toBeDefined();
    expect(optimizedStrategy.id).toBe('test-strategy');
    expect(optimizedStrategy.parameters).toBeDefined();
    expect(optimizedStrategy.metadata.optimization).toBeDefined();
  });

  test('should optimize strategy using random search', async () => {
    const mockStrategy = {
      id: 'test-strategy-2',
      name: 'Test Strategy 2',
      type: 'rsi-strategy',
      parameters: {
        rsiPeriod: 14,
        rsiOverbought: 70,
        rsiOversold: 30
      },
      metadata: {
        version: '1.0.0'
      }
    };

    const mockMarketData = Array.from({ length: 100 }, (_, i) => ({
      timestamp: Date.now() - i * 3600000,
      open: 50000 + i * 10,
      high: 51000 + i * 10,
      low: 49000 + i * 10,
      close: 50500 + i * 10,
      volume: 1000
    }));

    const optimizedStrategy = await optimizer.optimize(
      mockStrategy, 
      mockMarketData, 
      'randomSearch'
    );

    expect(optimizedStrategy).toBeDefined();
    expect(optimizedStrategy.parameters.rsiPeriod).toBeGreaterThanOrEqual(2);
    expect(optimizedStrategy.parameters.rsiPeriod).toBeLessThanOrEqual(30);
  });

  test('should throw error for unsupported algorithm', async () => {
    const mockStrategy = {
      id: 'test-strategy-3',
      name: 'Test Strategy 3',
      type: 'test-type',
      parameters: {},
      metadata: {}
    };

    const mockMarketData = [];

    await expect(
      optimizer.optimize(mockStrategy, mockMarketData, 'unsupported-algorithm')
    ).rejects.toThrow('Unsupported optimization algorithm');
  });

  test('should generate random parameters within ranges', () => {
    const ranges = {
      testParam1: { min: 0, max: 100, step: 1, type: 'integer' },
      testParam2: { min: 0.1, max: 1.0, step: 0.1, type: 'float' }
    };

    const randomParams = optimizer.generateRandomParams(ranges);

    expect(randomParams.testParam1).toBeGreaterThanOrEqual(0);
    expect(randomParams.testParam1).toBeLessThanOrEqual(100);
    expect(Number.isInteger(randomParams.testParam1)).toBe(true);

    expect(randomParams.testParam2).toBeGreaterThanOrEqual(0.1);
    expect(randomParams.testParam2).toBeLessThanOrEqual(1.0);
    expect(typeof randomParams.testParam2).toBe('number');
  });
});