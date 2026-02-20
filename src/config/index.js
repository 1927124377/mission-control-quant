/**
 * Main Configuration
 */
const marketAnalysisConfig = require('./market-analysis.config');
const strategyFactoryConfig = require('./strategy-factory.config');
const executionNetworkConfig = require('./execution-network.config');
const learningSystemConfig = require('./learning-system.config');
const securityConfig = require('./security.config');

module.exports = {
  marketAnalysis: marketAnalysisConfig,
  strategyFactory: strategyFactoryConfig,
  executionNetwork: executionNetworkConfig,
  learningSystem: learningSystemConfig,
  security: securityConfig,
  web: {
    port: process.env.PORT || 3000,
    allowedOrigins: ['http://localhost:3000', 'http://localhost:8080'],
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100 // limit each IP to 100 requests per windowMs
    }
  },
  // API keys (loaded from environment variables)
  exchanges: {
    binance: {
      apiKey: process.env.BINANCE_API_KEY,
      apiSecret: process.env.BINANCE_API_SECRET
    },
    bybit: {
      apiKey: process.env.BYBIT_API_KEY,
      apiSecret: process.env.BYBIT_API_SECRET
    },
    okx: {
      apiKey: process.env.OKX_API_KEY,
      apiSecret: process.env.OKX_API_SECRET
    }
  }
};