/**
 * Mission Control Performance Tests
 * Tests system performance under various conditions
 */
const MarketAnalyzer = require('../market-analysis/market-analyzer');
const StrategyFactory = require('../strategy-factory');
const OrderExecutor = require('../execution-network/order-executor');

describe('Mission Control Performance', () => {
  let analyzer, strategyFactory, orderExecutor;

  beforeAll(() => {
    // Initialize components with minimal configuration for performance testing
    analyzer = new MarketAnalyzer();
    
    const strategyConfig = require('../config/strategy-factory.config');
    strategyFactory = new StrategyFactory(strategyConfig);
    
    const executionConfig = require('../config/execution-network.config');
    const mockConnectors = {
      binance: { isConnected: () => true, getOrderBook: () => ({ asks: [], bids: [] }) },
      bybit: { isConnected: () => true, getOrderBook: () => ({ asks: [], bids: [] }) }
    };
    orderExecutor = new OrderExecutor(executionConfig, mockConnectors);
  });

  afterAll(async () => {
    await analyzer.shutdown();
    // OrderExecutor shutdown is handled in individual tests
  });

  test('should analyze market data quickly', async () => {
    // Create mock market data
    const mockData = Array.from({ length: 100 }, (_, i) => ({
      timestamp: Date.now() - (99 - i) * 60000,
      open: 50000 + Math.sin(i * 0.1) * 1000,
      high: 51000 + Math.sin(i * 0.1) * 1000,
      low: 49000 + Math.sin(i * 0.1) * 1000,
      close: 50500 + Math.sin(i * 0.1) * 1000,
      volume: 1000
    }));

    const startTime = Date.now();
    const analysis = await analyzer.calculateComprehensiveAnalysis(mockData, 'BTC/USDT', '1h');
    const endTime = Date.now();

    expect(analysis).toBeDefined();
    expect(endTime - startTime).toBeLessThan(200); // Should complete within 200ms
  });

  test('should handle strategy creation efficiently', async () => {
    const startTime = Date.now();
    
    // Get templates and create a strategy
    const templates = strategyFactory.getStrategyTemplates();
    expect(templates.length).toBeGreaterThan(0);
    
    const template = templates[0];
    const strategy = strategyFactory.createStrategy({
      templateName: template.name,
      parameters: {},
      riskSettings: {}
    });
    
    const endTime = Date.now();

    expect(strategy).toBeDefined();
    expect(strategy.id).toBeDefined();
    expect(endTime - startTime).toBeLessThan(50); // Should complete within 50ms
  });

  test('should execute orders with minimal latency', async () => {
    const mockOrder = {
      symbol: 'BTC/USDT',
      side: 'buy',
      type: 'market',
      quantity: 0.01
    };

    const startTime = Date.now();
    const result = await orderExecutor.executeOrder(mockOrder);
    const endTime = Date.now();

    expect(result).toBeDefined();
    expect(endTime - startTime).toBeLessThan(200); // Should complete within 200ms
  });
});