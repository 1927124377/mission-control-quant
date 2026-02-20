/**
 * Distributed Execution Network
 * Main entry point for the execution network module
 */
const ExchangeConnector = require('./exchange-connector');
const OrderManager = require('./order-manager');
const RiskManager = require('./risk-manager');
const ExecutionMonitor = require('./execution-monitor');

class ExecutionNetwork {
  constructor(config) {
    this.config = config;
    this.exchangeConnectors = new Map();
    this.orderManager = new OrderManager(config);
    this.riskManager = new RiskManager(config);
    this.executionMonitor = new ExecutionMonitor(config);
    
    this.initializeExchangeConnectors();
  }

  initializeExchangeConnectors() {
    // Initialize connectors for enabled exchanges
    if (this.config.exchanges.binance.enabled) {
      this.exchangeConnectors.set('binance', new ExchangeConnector('binance', this.config));
    }
    
    if (this.config.exchanges.bybit.enabled) {
      this.exchangeConnectors.set('bybit', new ExchangeConnector('bybit', this.config));
    }
    
    if (this.config.exchanges.okx.enabled) {
      this.exchangeConnectors.set('okx', new ExchangeConnector('okx', this.config));
    }
  }

  /**
   * Execute a trade order across multiple exchanges
   * @param {Object} order - Order to execute
   * @returns {Object} Execution result
   */
  async executeOrder(order) {
    // Validate order
    const validation = this.validateOrder(order);
    if (!validation.isValid) {
      throw new Error(`Invalid order: ${validation.errors.join(', ')}`);
    }

    // Check risk limits
    const riskCheck = await this.riskManager.checkRisk(order);
    if (!riskCheck.allowed) {
      throw new Error(`Risk check failed: ${riskCheck.reason}`);
    }

    // Route order to appropriate exchange(s)
    const executionResult = await this.routeOrder(order);
    
    // Monitor execution
    this.executionMonitor.trackExecution(executionResult);
    
    return executionResult;
  }

  /**
   * Get account balances across all connected exchanges
   * @returns {Object} Balances by exchange
   */
  async getBalances() {
    const balances = {};
    
    for (const [exchange, connector] of this.exchangeConnectors) {
      try {
        balances[exchange] = await connector.getBalances();
      } catch (error) {
        console.error(`Failed to get balances from ${exchange}:`, error.message);
        balances[exchange] = null;
      }
    }
    
    return balances;
  }

  /**
   * Get open positions across all exchanges
   * @returns {Object} Positions by exchange
   */
  async getPositions() {
    const positions = {};
    
    for (const [exchange, connector] of this.exchangeConnectors) {
      try {
        positions[exchange] = await connector.getPositions();
      } catch (error) {
        console.error(`Failed to get positions from ${exchange}:`, error.message);
        positions[exchange] = null;
      }
    }
    
    return positions;
  }

  /**
   * Cancel an order
   * @param {string} orderId - Order ID to cancel
   * @param {string} exchange - Exchange name
   * @returns {Object} Cancellation result
   */
  async cancelOrder(orderId, exchange) {
    const connector = this.exchangeConnectors.get(exchange);
    if (!connector) {
      throw new Error(`Exchange not found: ${exchange}`);
    }
    
    return await connector.cancelOrder(orderId);
  }

  /**
   * Validate order structure
   */
  validateOrder(order) {
    const errors = [];
    
    if (!order.symbol) errors.push('Order must have a symbol');
    if (!order.type) errors.push('Order must have a type');
    if (!order.side) errors.push('Order must have a side');
    if (!order.quantity && !order.quoteQuantity) errors.push('Order must have quantity or quoteQuantity');
    if (order.type === 'limit' && !order.price) errors.push('Limit order must have a price');
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Route order to appropriate exchange(s)
   */
  async routeOrder(order) {
    // Simple routing logic - in production, this would be more sophisticated
    // based on liquidity, fees, slippage, etc.
    const exchange = this.selectExchange(order);
    const connector = this.exchangeConnectors.get(exchange);
    
    if (!connector) {
      throw new Error(`No connector available for exchange: ${exchange}`);
    }
    
    const result = await connector.executeOrder(order);
    
    return {
      ...result,
      routedExchange: exchange,
      timestamp: Date.now()
    };
  }

  /**
   * Select best exchange for order execution
   */
  selectExchange(order) {
    // Simple selection logic - prefer Binance if available
    if (this.exchangeConnectors.has('binance')) {
      return 'binance';
    } else if (this.exchangeConnectors.has('bybit')) {
      return 'bybit';
    } else if (this.exchangeConnectors.has('okx')) {
      return 'okx';
    } else {
      throw new Error('No exchanges available for order execution');
    }
  }

  /**
   * Shutdown all exchange connections
   */
  async shutdown() {
    const shutdownPromises = [];
    
    for (const [exchange, connector] of this.exchangeConnectors) {
      shutdownPromises.push(connector.shutdown());
    }
    
    await Promise.all(shutdownPromises);
    console.log('Execution network shutdown complete');
  }
}

module.exports = ExecutionNetwork;