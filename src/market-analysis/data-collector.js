/**
 * Market Data Collector
 * Handles real-time and historical data collection from multiple exchanges
 */
const axios = require('axios');
const WebSocket = require('ws');
const { EventEmitter } = require('events');
const securityConfig = require('../config/security.config');

class DataCollector extends EventEmitter {
  constructor(config) {
    super();
    this.config = config;
    this.securityConfig = securityConfig;
    this.clients = new Map();
    this.subscribers = new Set();
    this.allowedDomains = new Set([
      'api.binance.com',
      'api.bybit.com', 
      'www.okx.com',
      'stream.binance.com',
      'stream.bybit.com',
      'ws.okx.com'
    ]);
    this.initializeClients();
  }

  // Validate URL before making requests
  validateUrl(url) {
    try {
      const parsedUrl = new URL(url);
      if (!this.allowedDomains.has(parsedUrl.hostname)) {
        throw new Error(`Domain not allowed: ${parsedUrl.hostname}`);
      }
      if (parsedUrl.protocol !== 'https:') {
        throw new Error('Only HTTPS connections allowed');
      }
      return true;
    } catch (error) {
      console.error('URL validation failed:', error.message);
      throw new Error('Invalid or unsafe URL');
    }
  }

  // Secure HTTP client with validation
  createSecureClient(baseURL) {
    this.validateUrl(baseURL);
    
    return axios.create({
      baseURL: baseURL,
      timeout: this.securityConfig.network.timeoutMs,
      headers: {
        'User-Agent': 'MissionControl-Quant/1.0',
        'Accept': 'application/json'
      },
      maxRedirects: 0, // Prevent redirects
      validateStatus: (status) => {
        return status >= 200 && status < 300; // Only accept successful responses
      }
    });
  }

  initializeClients() {
    // Initialize Binance client
    if (this.config.exchanges.binance.enabled) {
      this.clients.set('binance', {
        rest: axios.create({
          baseURL: this.config.exchanges.binance.baseUrl,
          timeout: 5000,
          headers: {
            'User-Agent': 'MissionControl-Quant/1.0'
          }
        }),
        ws: null
      });
    }

    // Initialize Bybit client
    if (this.config.exchanges.bybit.enabled) {
      this.clients.set('bybit', {
        rest: axios.create({
          baseURL: this.config.exchanges.bybit.baseUrl,
          timeout: 5000,
          headers: {
            'User-Agent': 'MissionControl-Quant/1.0'
          }
        }),
        ws: null
      });
    }

    // Initialize OKX client
    if (this.config.exchanges.okx.enabled) {
      this.clients.set('okx', {
        rest: axios.create({
          baseURL: this.config.exchanges.okx.baseUrl,
          timeout: 5000,
          headers: {
            'User-Agent': 'MissionControl-Quant/1.0'
          }
        }),
        ws: null
      });
    }
  }

  async getHistoricalData(exchange, symbol, timeframe, limit = 1000) {
    try {
      let data;
      
      switch (exchange) {
        case 'binance':
          const binanceResponse = await this.clients.get('binance').rest.get(
            `/api/v3/klines`,
            {
              params: {
                symbol: symbol.replace('/', ''),
                interval: timeframe,
                limit: Math.min(limit, this.config.marketData.maxHistoricalBars)
              }
            }
          );
          data = binanceResponse.data.map(candle => ({
            timestamp: candle[0],
            open: parseFloat(candle[1]),
            high: parseFloat(candle[2]),
            low: parseFloat(candle[3]),
            close: parseFloat(candle[4]),
            volume: parseFloat(candle[5])
          }));
          break;

        case 'bybit':
          const bybitResponse = await this.clients.get('bybit').rest.get(
            `/v5/market/kline`,
            {
              params: {
                category: 'spot',
                symbol: symbol.replace('/', ''),
                interval: timeframe,
                limit: Math.min(limit, this.config.marketData.maxHistoricalBars)
              }
            }
          );
          data = bybitResponse.result.list.map(candle => ({
            timestamp: parseInt(candle[0]),
            open: parseFloat(candle[1]),
            high: parseFloat(candle[2]),
            low: parseFloat(candle[3]),
            close: parseFloat(candle[4]),
            volume: parseFloat(candle[5])
          }));
          break;

        case 'okx':
          const okxResponse = await this.clients.get('okx').rest.get(
            `/api/v5/market/candles`,
            {
              params: {
                instId: symbol.replace('/', '-'),
                bar: timeframe,
                limit: Math.min(limit, this.config.marketData.maxHistoricalBars)
              }
            }
          );
          data = okxResponse.data.map(candle => ({
            timestamp: parseInt(candle[0]),
            open: parseFloat(candle[1]),
            high: parseFloat(candle[2]),
            low: parseFloat(candle[3]),
            close: parseFloat(candle[4]),
            volume: parseFloat(candle[5])
          }));
          break;

        default:
          throw new Error(`Unsupported exchange: ${exchange}`);
      }

      return data;
    } catch (error) {
      console.error(`Error fetching historical data from ${exchange}:`, error.message);
      throw error;
    }
  }

  subscribe(symbol, timeframe) {
    const key = `${symbol}-${timeframe}`;
    this.subscribers.add(key);
    
    // TODO: Implement WebSocket connections for real-time data
    console.log(`Subscribed to ${symbol} ${timeframe}`);
  }

  unsubscribe(symbol, timeframe) {
    const key = `${symbol}-${timeframe}`;
    this.subscribers.delete(key);
    console.log(`Unsubscribed from ${symbol} ${timeframe}`);
  }

  async shutdown() {
    // Close all WebSocket connections
    for (const [exchange, client] of this.clients) {
      if (client.ws && client.ws.readyState === WebSocket.OPEN) {
        client.ws.close();
      }
    }
    console.log('Data collector shutdown complete');
  }
}

module.exports = DataCollector;