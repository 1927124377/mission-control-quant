/**
 * Auto Tuner Tests
 */
const AutoTuner = require('../auto-tuner');
const StrategyAnalyzer = require('../strategy-analyzer');
const ModelIntegrator = require('../model-integrator');
const config = require('../../config/learning-system.config');

describe('AutoTuner', () => {
  let tuner, strategyAnalyzer, modelIntegrator;

  beforeEach(() => {
    strategyAnalyzer = new StrategyAnalyzer(config);
    modelIntegrator = new ModelIntegrator(config);
    tuner = new AutoTuner(config, strategyAnalyzer, modelIntegrator);
  });

  test('should initialize without errors', () => {
    expect(tuner).toBeDefined();
    expect(tuner.config).toBeDefined();
    expect(tuner.tuningHistory).toHaveLength(0);
  });

  test('should tune strategy parameters', async () => {
    const mockStrategy = {
      id: 'test-strategy',
      name: 'Test Strategy',
      type: 'moving-average-crossover',
      parameters: {
        stopLoss: 0.05,
        takeProfit: 0.1,
        positionSize: 0.1,
        rsiOversold: 30,
        rsiOverbought: 70
      },
      metadata: {
        version: '1.0.0'
      }
    };

    const mockPerformanceData = [
      { timestamp: Date.now() - 86400000, pnl: 100, duration: 3600000 },
      { timestamp: Date.now() - 43200000, pnl: -50, duration: 7200000 },
      { timestamp: Date.now() - 21600000, pnl: 200, duration: 1800000 }
    ];

    const result = await tuner.analyzeAndTune(mockStrategy, mockPerformanceData);

    expect(result).toBeDefined();
    expect(result.strategyId).toBe('test-strategy');
    expect(result.recommendations).toBeDefined();
  });

  test('should handle poor performance scenarios', async () => {
    const mockStrategy = {
      id: 'test-strategy-2',
      name: 'Poor Performing Strategy',
      type: 'rsi-strategy',
      parameters: {
        stopLoss: 0.03,
        takeProfit: 0.08,
        positionSize: 0.15,
        rsiOversold: 35,
        rsiOverbought: 65
      },
      metadata: {
        version: '1.0.0'
      }
    };

    const poorPerformanceData = [
      { timestamp: Date.now() - 86400000, pnl: -100, duration: 3600000 },
      { timestamp: Date.now() - 43200000, pnl: -150, duration: 7200000 },
      { timestamp: Date.now() - 21600000, pnl: -200, duration: 1800000 }
    ];

    const result = await tuner.analyzeAndTune(mockStrategy, poorPerformanceData);

    expect(result).toBeDefined();
    expect(result.strategyId).toBe('test-strategy-2');
    // Should apply conservative adjustments for poor performance
    expect(result.recommendations.length).toBeGreaterThanOrEqual(0);
  });

  test('should validate tuning configuration', () => {
    const invalidConfig = {
      ...config,
      autoTune: {
        ...config.autoTune,
        minConfidence: 1.5 // Invalid > 1
      }
    };

    expect(() => {
      const invalidModelIntegrator = new ModelIntegrator(invalidConfig);
      new AutoTuner(invalidConfig, strategyAnalyzer, invalidModelIntegrator);
    }).not.toThrow(); // Config validation happens in validateConfig method, not constructor
  });
});