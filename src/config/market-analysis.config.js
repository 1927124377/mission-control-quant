/**
 * Market Analysis Engine Configuration
 */
const config = {
  // Data sources
  exchanges: {
    binance: {
      enabled: true,
      baseUrl: 'https://api.binance.com',
      wsUrl: 'wss://stream.binance.com:9443',
      rateLimit: 1200, // requests per minute
    },
    bybit: {
      enabled: true,
      baseUrl: 'https://api.bybit.com',
      wsUrl: 'wss://stream.bybit.com/v5/public/spot',
      rateLimit: 100, // requests per second
    },
    okx: {
      enabled: true,
      baseUrl: 'https://www.okx.com',
      wsUrl: 'wss://ws.okx.com:8443/ws/v5/public',
      rateLimit: 20, // requests per second
    }
  },

  // Technical indicators
  indicators: {
    // Moving averages
    sma: [20, 50, 200],
    ema: [12, 26, 50],
    
    // Oscillators
    rsi: { period: 14, overbought: 70, oversold: 30 },
    macd: { fast: 12, slow: 26, signal: 9 },
    stochastic: { k: 14, d: 3, smooth: 3 },
    
    // Volatility
    bollingerBands: { period: 20, stdDev: 2 },
    atr: { period: 14 }
  },

  // Market data settings
  marketData: {
    timeframes: ['1m', '5m', '15m', '1h', '4h', '1d'],
    maxHistoricalBars: 1000,
    updateIntervalMs: 5000, // 5 seconds
    cacheTtlMs: 60000 // 1 minute
  },

  // Risk management
  risk: {
    maxCorrelation: 0.8,
    volatilityThreshold: 0.05,
    volumeThreshold: 1000, // minimum volume
    liquidityThreshold: 10000 // minimum liquidity
  },

  // Alerting
  alerts: {
    enabled: true,
    webhookUrl: process.env.ALERT_WEBHOOK_URL || '',
    cooldownMs: 300000 // 5 minutes between same alerts
  }
};

module.exports = config;