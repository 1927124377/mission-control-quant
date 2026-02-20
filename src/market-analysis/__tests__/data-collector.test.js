/**
 * Data Collector Tests
 */
const DataCollector = require('../data-collector');
const config = require('../../config/market-analysis.config');

describe('DataCollector', () => {
  let collector;

  beforeEach(() => {
    // Mock config to disable exchanges for testing
    const mockConfig = {
      ...config,
      exchanges: {
        binance: { enabled: false },
        bybit: { enabled: false },
        okx: { enabled: false }
      }
    };
    collector = new DataCollector(mockConfig);
  });

  afterEach(async () => {
    await collector.shutdown();
  });

  test('should initialize without errors', () => {
    expect(collector).toBeDefined();
    expect(collector.clients.size).toBe(0);
  });

  test('should handle subscription', () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    collector.subscribe('BTC/USDT', '1h');
    expect(collector.subscribers.has('BTC/USDT-1h')).toBe(true);
    
    collector.unsubscribe('BTC/USDT', '1h');
    expect(collector.subscribers.has('BTC/USDT-1h')).toBe(false);
    
    consoleSpy.mockRestore();
  });

  test('should shutdown gracefully', async () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    await collector.shutdown();
    expect(consoleSpy).toHaveBeenCalledWith('Data collector shutdown complete');
    consoleSpy.mockRestore();
  });
});