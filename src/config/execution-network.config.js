/**
 * Execution Network Configuration
 */
const config = {
  // Exchange connectors
  exchanges: {
    binance: {
      enabled: true,
      apiKey: process.env.BINANCE_API_KEY || '',
      apiSecret: process.env.BINANCE_API_SECRET || '',
      testnet: false,
      rateLimit: 1200, // requests per minute
      timeout: 5000
    },
    bybit: {
      enabled: true,
      apiKey: process.env.BYBIT_API_KEY || '',
      apiSecret: process.env.BYBIT_API_SECRET || '',
      testnet: false,
      rateLimit: 100, // requests per second
      timeout: 5000
    },
    okx: {
      enabled: true,
      apiKey: process.env.OKX_API_KEY || '',
      apiSecret: process.env.OKX_API_SECRET || '',
      passphrase: process.env.OKX_PASSPHRASE || '',
      testnet: false,
      rateLimit: 20, // requests per second
      timeout: 5000
    }
  },

  // Order execution settings
  execution: {
    defaultTimeInForce: 'GTC',
    maxRetries: 3,
    retryDelayMs: 1000,
    slippageTolerance: 0.01, // 1%
    minOrderSize: 0.001,
    maxOrderSize: 100
  },

  // Risk management
  risk: {
    maxPositionSize: 10, // maximum position size in base asset
    maxDailyLoss: 0.05, // 5% of portfolio
    maxVolatility: 0.1, // 10% volatility threshold
    minLiquidity: 10000, // minimum $10k liquidity
    correlationLimit: 0.8, // maximum correlation with other positions
    stopLossPercentage: 0.02, // 2% stop loss
    takeProfitPercentage: 0.05 // 5% take profit
  },

  // Order routing
  routing: {
    strategy: 'primary', // 'primary', 'best_price', or 'split'
    primaryExchange: 'binance',
    fallbackExchanges: ['bybit', 'okx'],
    priceTolerance: 0.001, // 0.1% price difference tolerance
    latencyThreshold: 100 // ms
  },

  // Monitoring and alerts
  monitoring: {
    enabled: true,
    alertWebhookUrl: process.env.ALERT_WEBHOOK_URL || '',
    orderStatusCheckInterval: 5000, // 5 seconds
    positionMonitoringInterval: 60000, // 1 minute
    performanceMetricsInterval: 300000 // 5 minutes
  }
};

module.exports = config;