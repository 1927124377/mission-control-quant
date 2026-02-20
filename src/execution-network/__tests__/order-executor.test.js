/**
 * Order Executor Tests
 */
const OrderExecutor = require('../order-executor');
const config = require('../../config/execution-network.config');

// Mock exchange connectors
const mockExchangeConnectors = {
  binance: {
    isConnected: () => true,
    placeOrder: async (order) => ({
      orderId: 'mock_order_123',
      status: 'filled',
      filledQuantity: order.quantity,
      averagePrice: order.price || 50000
    }),
    cancelOrder: async () => ({ success: true })
  },
  bybit: {
    isConnected: () => true,
    placeOrder: async (order) => ({
      orderId: 'mock_order_456',
      status: 'filled',
      filledQuantity: order.quantity,
      averagePrice: order.price || 50000
    }),
    cancelOrder: async () => ({ success: true })
  }
};

describe('OrderExecutor', () => {
  let executor;

  beforeEach(() => {
    executor = new OrderExecutor(config, mockExchangeConnectors);
  });

  afterEach(async () => {
    await executor.shutdown();
  });

  test('should initialize without errors', () => {
    expect(executor).toBeDefined();
    expect(executor.exchangeConnectors).toBe(mockExchangeConnectors);
  });

  test('should validate order parameters', () => {
    const validOrder = {
      symbol: 'BTC/USDT',
      side: 'buy',
      type: 'market',
      quantity: 0.1
    };

    const validation = { isValid: true, errors: [] };
    // Since validateOrder throws on error, successful execution means valid
    expect(() => executor.validateOrder(validOrder)).not.toThrow();
  });

  test('should detect invalid order', () => {
    const invalidOrder = {
      symbol: 'BTC/USDT',
      side: 'invalid_side',
      type: 'market',
      quantity: 0.1
    };

    expect(() => executor.validateOrder(invalidOrder)).toThrow('Invalid order side. Must be "buy" or "sell"');
  });

  test('should handle order execution queue', async () => {
    const order = {
      symbol: 'BTC/USDT',
      side: 'buy',
      type: 'market',
      quantity: 0.1
    };

    const result = await executor.executeOrder(order);
    
    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0].exchange).toBeDefined();
    expect(result[0].status).toBe('filled');
  });
});