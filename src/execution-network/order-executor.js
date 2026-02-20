/**
 * Order Executor
 * Handles order execution across multiple exchanges with risk management
 */
const _ = require('lodash');
const EventEmitter = require('events');
const { validateOrderSecurity } = require('../security/sandbox');

class OrderExecutor extends EventEmitter {
  constructor(config, exchangeConnectors) {
    super();
    this.config = config;
    this.exchangeConnectors = exchangeConnectors;
    this.activeOrders = new Map();
    this.executionHistory = [];
    
    // Initialize security sandbox
    this.securityEnabled = config.security?.enabled || false;
  }

  /**
   * Execute a trading order
   * @param {Object} order - Order details
   * @returns {Promise<Object>} Execution result
   */
  async executeOrder(order) {
    try {
      // Validate order
      this.validateOrder(order);

      // Apply risk management checks
      await this.applyRiskChecks(order);

      // Route order to appropriate exchange(s)
      const executionPlan = this.createExecutionPlan(order);
      
      // Execute order
      const results = await this.executeExecutionPlan(executionPlan);
      
      // Record execution
      this.recordExecution(order, results);
      
      // Emit execution event
      this.emit('orderExecuted', { order, results });
      
      return results;
    } catch (error) {
      console.error('Order execution failed:', error.message);
      this.emit('orderFailed', { order, error: error.message });
      throw error;
    }
  }

  /**
   * Validate order parameters
   */
  validateOrder(order) {
    const requiredFields = ['symbol', 'side', 'type', 'quantity'];
    for (const field of requiredFields) {
      if (!order[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    if (!['buy', 'sell'].includes(order.side)) {
      throw new Error('Invalid order side. Must be "buy" or "sell"');
    }

    if (!['market', 'limit', 'stop_limit'].includes(order.type)) {
      throw new Error('Invalid order type');
    }

    if (order.quantity <= 0) {
      throw new Error('Order quantity must be positive');
    }

    if (order.type === 'limit' && !order.price) {
      throw new Error('Limit orders require a price');
    }
  }

  /**
   * Apply risk management checks
   */
  async applyRiskChecks(order) {
    // Position size check
    const currentExposure = await this.getCurrentExposure(order.symbol);
    const maxPositionSize = this.config.risk.maxPositionSize;
    if (currentExposure + order.quantity > maxPositionSize) {
      throw new Error('Order exceeds maximum position size');
    }

    // Daily loss limit check
    const dailyLoss = await this.getDailyLoss();
    if (dailyLoss >= this.config.risk.maxDailyLoss) {
      throw new Error('Daily loss limit exceeded');
    }

    // Volatility check
    const volatility = await this.getMarketVolatility(order.symbol);
    if (volatility > this.config.risk.maxVolatility) {
      throw new Error('Market volatility too high for order execution');
    }

    // Liquidity check
    const liquidity = await this.getMarketLiquidity(order.symbol);
    if (liquidity < this.config.risk.minLiquidity) {
      throw new Error('Insufficient market liquidity');
    }
  }

  /**
   * Create execution plan for order
   */
  createExecutionPlan(order) {
    const plan = {
      orderId: this.generateOrderId(),
      order: order,
      executions: []
    };

    // Simple routing logic - in production, this would be more sophisticated
    if (this.config.routing.strategy === 'best_price') {
      // Route to exchange with best price
      const bestExchange = this.findBestPriceExchange(order);
      plan.executions.push({
        exchange: bestExchange,
        quantity: order.quantity,
        price: order.price
      });
    } else if (this.config.routing.strategy === 'split') {
      // Split order across multiple exchanges
      const exchanges = Object.keys(this.exchangeConnectors);
      const quantityPerExchange = order.quantity / exchanges.length;
      
      exchanges.forEach(exchange => {
        plan.executions.push({
          exchange: exchange,
          quantity: quantityPerExchange,
          price: order.price
        });
      });
    } else {
      // Default to primary exchange
      plan.executions.push({
        exchange: this.config.routing.primaryExchange,
        quantity: order.quantity,
        price: order.price
      });
    }

    return plan;
  }

  /**
   * Find exchange with best price for the order
   */
  findBestPriceExchange(order) {
    let bestExchange = this.config.routing.primaryExchange;
    let bestPrice = order.price || Infinity;

    for (const [exchangeName, connector] of Object.entries(this.exchangeConnectors)) {
      if (connector.isConnected()) {
        const orderBook = connector.getOrderBook(order.symbol);
        if (orderBook) {
          const price = order.side === 'buy' 
            ? orderBook.asks[0]?.price 
            : orderBook.bids[0]?.price;
          
          if (price && 
              ((order.side === 'buy' && price < bestPrice) || 
               (order.side === 'sell' && price > bestPrice))) {
            bestPrice = price;
            bestExchange = exchangeName;
          }
        }
      }
    }

    return bestExchange;
  }

  /**
   * Execute the execution plan
   */
  async executeExecutionPlan(plan) {
    const results = [];

    for (const execution of plan.executions) {
      try {
        const connector = this.exchangeConnectors[execution.exchange];
        if (!connector) {
          throw new Error(`Exchange connector not found: ${execution.exchange}`);
        }

        const orderParams = {
          symbol: plan.order.symbol,
          side: plan.order.side,
          type: plan.order.type,
          quantity: execution.quantity,
          price: execution.price,
          timeInForce: plan.order.timeInForce || 'GTC'
        };

        const result = await connector.placeOrder(orderParams);
        results.push({
          exchange: execution.exchange,
          orderId: result.orderId,
          status: result.status,
          filledQuantity: result.filledQuantity,
          averagePrice: result.averagePrice,
          timestamp: Date.now()
        });

        // Track active order
        this.activeOrders.set(result.orderId, {
          ...plan.order,
          exchange: execution.exchange,
          executionId: result.orderId
        });
      } catch (error) {
        console.error(`Execution failed on ${execution.exchange}:`, error.message);
        results.push({
          exchange: execution.exchange,
          status: 'failed',
          error: error.message,
          timestamp: Date.now()
        });
      }
    }

    return results;
  }

  /**
   * Record execution in history
   */
  recordExecution(order, results) {
    const executionRecord = {
      orderId: order.id || this.generateOrderId(),
      order: order,
      results: results,
      timestamp: Date.now()
    };

    this.executionHistory.push(executionRecord);

    // Keep only last 1000 executions
    if (this.executionHistory.length > 1000) {
      this.executionHistory = this.executionHistory.slice(-1000);
    }
  }

  /**
   * Get current exposure for a symbol
   */
  async getCurrentExposure(symbol) {
    let totalExposure = 0;
    
    for (const [exchangeName, connector] of Object.entries(this.exchangeConnectors)) {
      try {
        const positions = await connector.getPositions();
        const symbolPosition = positions.find(p => p.symbol === symbol);
        if (symbolPosition) {
          totalExposure += Math.abs(symbolPosition.size);
        }
      } catch (error) {
        console.warn(`Failed to get positions from ${exchangeName}:`, error.message);
      }
    }
    
    return totalExposure;
  }

  /**
   * Get daily loss
   */
  async getDailyLoss() {
    const today = new Date().toISOString().split('T')[0];
    const todayTrades = this.executionHistory.filter(record => 
      new Date(record.timestamp).toISOString().split('T')[0] === today
    );

    let totalLoss = 0;
    for (const trade of todayTrades) {
      if (trade.results.some(r => r.pnl && r.pnl < 0)) {
        const loss = trade.results.reduce((sum, r) => sum + (r.pnl < 0 ? r.pnl : 0), 0);
        totalLoss += Math.abs(loss);
      }
    }

    return totalLoss;
  }

  /**
   * Get market volatility
   */
  async getMarketVolatility(symbol) {
    // This would integrate with the market analysis engine
    // For now, return a mock value
    return 0.02; // 2% volatility
  }

  /**
   * Get market liquidity
   */
  async getMarketLiquidity(symbol) {
    // This would check order book depth
    // For now, return a mock value
    return 100000; // $100k liquidity
  }

  /**
   * Generate unique order ID
   */
  generateOrderId() {
    return `ord_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Cancel an active order
   */
  async cancelOrder(orderId) {
    const order = this.activeOrders.get(orderId);
    if (!order) {
      throw new Error(`Order not found: ${orderId}`);
    }

    try {
      const connector = this.exchangeConnectors[order.exchange];
      await connector.cancelOrder(order.executionId);
      
      this.activeOrders.delete(orderId);
      this.emit('orderCancelled', { orderId });
      
      return { success: true };
    } catch (error) {
      console.error('Order cancellation failed:', error.message);
      throw error;
    }
  }

  /**
   * Get execution history
   */
  getExecutionHistory(limit = 100) {
    return this.executionHistory.slice(-limit);
  }

  /**
   * Shutdown the executor
   */
  async shutdown() {
    // Cancel all active orders
    const activeOrderIds = Array.from(this.activeOrders.keys());
    for (const orderId of activeOrderIds) {
      try {
        await this.cancelOrder(orderId);
      } catch (error) {
        console.warn(`Failed to cancel order ${orderId}:`, error.message);
      }
    }
    
    console.log('Order executor shutdown complete');
  }
}

module.exports = OrderExecutor;