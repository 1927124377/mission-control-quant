/**
 * Binance Exchange Connector
 * Handles order execution and account management for Binance
 */
const axios = require('axios');
const WebSocket = require('ws');
const crypto = require('crypto');

class BinanceConnector {
  constructor(config) {
    this.config = config;
    this.apiKey = process.env.BINANCE_API_KEY;
    this.apiSecret = process.env.BINANCE_API_SECRET;
    
    if (!this.apiKey || !this.apiSecret) {
      throw new Error('Binance API key and secret are required');
    }

    this.restClient = axios.create({
      baseURL: 'https://api.binance.com',
      timeout: 5000,
      headers: {
        'User-Agent': 'MissionControl-Quant/1.0'
      }
    });

    this.wsClient = null;
    this.orderCallbacks = new Map();
    this.initializeWebSocket();
  }

  /**
   * Generate signature for authenticated requests
   */
  generateSignature(params) {
    const queryString = Object.keys(params)
      .sort()
      .map(key => `${key}=${params[key]}`)
      .join('&');
    
    return crypto
      .createHmac('sha256', this.apiSecret)
      .update(queryString)
      .digest('hex');
  }

  /**
   * Make authenticated REST request
   */
  async makeAuthenticatedRequest(method, endpoint, params = {}) {
    const timestamp = Date.now();
    const queryParams = {
      ...params,
      timestamp
    };

    const signature = this.generateSignature(queryParams);
    const urlParams = new URLSearchParams(queryParams);
    urlParams.append('signature', signature);

    const config = {
      headers: {
        'X-MBX-APIKEY': this.apiKey
      }
    };

    try {
      let response;
      if (method === 'GET') {
        response = await this.restClient.get(`${endpoint}?${urlParams}`, config);
      } else if (method === 'POST') {
        response = await this.restClient.post(endpoint, urlParams, config);
      } else if (method === 'DELETE') {
        response = await this.restClient.delete(`${endpoint}?${urlParams}`, config);
      }
      
      return response.data;
    } catch (error) {
      console.error(`Binance API error (${method} ${endpoint}):`, error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Initialize WebSocket connection for real-time updates
   */
  initializeWebSocket() {
    // Implementation for user data stream
    // This would handle real-time order updates, account balance changes, etc.
    console.log('Binance WebSocket connection initialized (mock)');
  }

  /**
   * Place a new order
   */
  async placeOrder(order) {
    const params = {
      symbol: order.symbol.replace('/', ''),
      side: order.side.toUpperCase(),
      type: order.type.toUpperCase(),
      quantity: order.quantity
    };

    // Add price for limit orders
    if (order.type === 'limit') {
      params.price = order.price;
      params.timeInForce = 'GTC';
    }

    try {
      const response = await this.makeAuthenticatedRequest('POST', '/api/v3/order', params);
      
      const executedOrder = {
        id: response.orderId,
        exchangeOrderId: response.orderId,
        symbol: order.symbol,
        side: order.side,
        type: order.type,
        quantity: parseFloat(response.executedQty),
        price: parseFloat(response.price) || order.price,
        status: response.status.toLowerCase(),
        timestamp: response.transactTime,
        filled: parseFloat(response.executedQty),
        remaining: parseFloat(response.origQty) - parseFloat(response.executedQty),
        cost: parseFloat(response.cummulativeQuoteQty) || 0
      };

      return executedOrder;
    } catch (error) {
      throw new Error(`Failed to place Binance order: ${error.message}`);
    }
  }

  /**
   * Cancel an existing order
   */
  async cancelOrder(orderId, symbol) {
    const params = {
      symbol: symbol.replace('/', ''),
      orderId
    };

    try {
      const response = await this.makeAuthenticatedRequest('DELETE', '/api/v3/order', params);
      
      return {
        id: response.orderId,
        status: 'canceled',
        timestamp: Date.now()
      };
    } catch (error) {
      throw new Error(`Failed to cancel Binance order: ${error.message}`);
    }
  }

  /**
   * Get order status
   */
  async getOrderStatus(orderId, symbol) {
    const params = {
      symbol: symbol.replace('/', ''),
      orderId
    };

    try {
      const response = await this.makeAuthenticatedRequest('GET', '/api/v3/order', params);
      
      return {
        id: response.orderId,
        symbol: symbol,
        side: response.side.toLowerCase(),
        type: response.type.toLowerCase(),
        quantity: parseFloat(response.origQty),
        price: parseFloat(response.price),
        status: response.status.toLowerCase(),
        timestamp: response.time,
        filled: parseFloat(response.executedQty),
        remaining: parseFloat(response.origQty) - parseFloat(response.executedQty),
        cost: parseFloat(response.cummulativeQuoteQty) || 0
      };
    } catch (error) {
      throw new Error(`Failed to get Binance order status: ${error.message}`);
    }
  }

  /**
   * Get account information
   */
  async getAccountInfo() {
    try {
      const response = await this.makeAuthenticatedRequest('GET', '/api/v3/account');
      
      const balances = response.balances.reduce((acc, balance) => {
        if (parseFloat(balance.free) > 0 || parseFloat(balance.locked) > 0) {
          acc[balance.asset] = {
            free: parseFloat(balance.free),
            locked: parseFloat(balance.locked),
            total: parseFloat(balance.free) + parseFloat(balance.locked)
          };
        }
        return acc;
      }, {});

      return {
        balances,
        permissions: response.permissions,
        timestamp: response.updateTime
      };
    } catch (error) {
      throw new Error(`Failed to get Binance account info: ${error.message}`);
    }
  }

  /**
   * Close connection
   */
  close() {
    if (this.wsClient) {
      this.wsClient.close();
    }
    console.log('Binance connector closed');
  }
}

module.exports = BinanceConnector;