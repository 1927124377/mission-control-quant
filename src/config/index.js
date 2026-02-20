/**
 * Main Configuration
 * Central configuration for the entire Mission Control system
 */
const path = require('path');

// Load environment variables
require('dotenv').config();

const config = {
  // Market Analysis Configuration
  marketAnalysis: require('./market-analysis.config'),
  
  // Strategy Factory Configuration  
  strategyFactory: require('./strategy-factory.config'),
  
  // Execution Network Configuration
  executionNetwork: require('./execution-network.config'),
  
  // Learning System Configuration
  learningSystem: require('./learning-system.config'),
  
  // Security Configuration
  security: require('./security.config'),
  
  // Application settings
  app: {
    name: 'Mission Control Quant Trading System',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT) || 3000,
    logLevel: process.env.LOG_LEVEL || 'info'
  },
  
  // Risk management defaults
  defaultRiskSettings: {
    maxPositionSize: 0.1,
    maxDailyLoss: 0.02,
    stopLossPercentage: 5,
    correlationLimit: 0.8
  }
};

module.exports = config;