require('dotenv').config();

const config = {
  // Exchange Configuration
  exchanges: {
    binance: {
      apiKey: process.env.BINANCE_API_KEY,
      apiSecret: process.env.BINANCE_API_SECRET,
      baseUrl: 'https://api.binance.com',
      websocketUrl: 'wss://stream.binance.com:9443'
    },
    bybit: {
      apiKey: process.env.BYBIT_API_KEY,
      apiSecret: process.env.BYBIT_API_SECRET,
      baseUrl: 'https://api.bybit.com',
      websocketUrl: 'wss://stream.bybit.com/v5/public/linear'
    },
    okx: {
      apiKey: process.env.OKX_API_KEY,
      apiSecret: process.env.OKX_API_SECRET,
      baseUrl: 'https://www.okx.com',
      websocketUrl: 'wss://ws.okx.com:8443/ws/v5/public'
    }
  },

  // Database Configuration
  database: {
    url: process.env.DATABASE_URL || 'postgresql://localhost:5432/mission_control'
  },

  // Redis Configuration
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379'
  },

  // Application Settings
  app: {
    port: parseInt(process.env.PORT) || 3000,
    env: process.env.NODE_ENV || 'development',
    logLevel: process.env.LOG_LEVEL || 'info'
  },

  // Risk Management
  risk: {
    maxPositionSize: parseFloat(process.env.MAX_POSITION_SIZE) || 10000,
    maxDailyLoss: parseFloat(process.env.MAX_DAILY_LOSS) || 500,
    stopLossPercentage: parseFloat(process.env.STOP_LOSS_PERCENTAGE) || 2.0
  },

  // Webhooks
  webhooks: {
    alert: process.env.ALERT_WEBHOOK_URL,
    trade: process.env.TRADE_WEBHOOK_URL
  }
};

// Validate required environment variables
const requiredEnvVars = [
  'BINANCE_API_KEY',
  'BINANCE_API_SECRET',
  'BYBIT_API_KEY', 
  'BYBIT_API_SECRET',
  'OKX_API_KEY',
  'OKX_API_SECRET'
];

requiredEnvVars.forEach(envVar => {
  if (!process.env[envVar]) {
    console.warn(`Warning: ${envVar} is not set in environment variables`);
  }
});

module.exports = config;