/**
 * Mission Control - Quant Trading System
 * Main entry point
 */
require('dotenv').config();

const MarketAnalyzer = require('./market-analysis/market-analyzer');
const StrategyFactory = require('./strategy-factory');
const OrderExecutor = require('./execution-network/order-executor');
const AutoTuner = require('./learning-system/auto-tuner');
const WebServer = require('./web/server');

async function main() {
  console.log('🚀 Starting Mission Control Quant Trading System...');
  
  try {
    // Initialize core modules
    const analyzer = new MarketAnalyzer();
    const strategyFactory = new StrategyFactory(require('./config/strategy-factory.config'));
    
    // Mock exchange connectors for order executor
    const mockConnectors = {};
    const orderExecutor = new OrderExecutor(
      require('./config/execution-network.config'), 
      mockConnectors
    );
    
    const autoTuner = new AutoTuner(
      require('./config/learning-system.config'),
      { analyzePerformance: () => ({}) },
      { getPrediction: () => ({}) }
    );
    
    console.log('✅ Core modules initialized');
    
    // Initialize web server
    const webServer = new WebServer(
      require('./config/index'),
      analyzer,
      strategyFactory,
      orderExecutor,
      autoTuner
    );
    
    // Start web server
    webServer.start();
    
    console.log('✅ Web server started');
    
    // Graceful shutdown handler
    process.on('SIGINT', async () => {
      console.log('\n🛑 Shutting down Mission Control...');
      await analyzer.shutdown();
      await orderExecutor.shutdown();
      webServer.shutdown();
      process.exit(0);
    });
    
    process.on('SIGTERM', async () => {
      console.log('\n🛑 Shutting down Mission Control...');
      await analyzer.shutdown();
      await orderExecutor.shutdown();
      webServer.shutdown();
      process.exit(0);
    });
    
  } catch (error) {
    console.error('❌ Fatal error:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  MarketAnalyzer,
  StrategyFactory,
  OrderExecutor,
  AutoTuner,
  WebServer
};