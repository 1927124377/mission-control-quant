/**
 * Mission Control - Quant Trading System
 * Main entry point with security sandbox
 */
require('dotenv').config();

// Initialize security sandbox first
const SecuritySandbox = require('./security/sandbox');
const securityConfig = require('./config/security.config');
const sandbox = new SecuritySandbox(securityConfig);

// Enable security measures
sandbox.enableFilesystemRestrictions();
sandbox.enableNetworkRestrictions();
sandbox.enableEnvironmentProtection();

const MarketAnalyzer = require('./market-analysis/market-analyzer');
const StrategyFactory = require('./strategy-factory');

async function main() {
  console.log('🛡️  Starting Mission Control Quant Trading System with Security Sandbox...');
  
  try {
    // Initialize market analysis engine
    const analyzer = new MarketAnalyzer();
    
    // Initialize strategy factory
    const strategyFactory = new StrategyFactory(require('./config/strategy-factory.config'));
    
    console.log('✅ Market Analysis Engine initialized');
    console.log('✅ Strategy Factory initialized');
    console.log('✅ Security Sandbox active');
    
    // Example usage
    // const analysis = await analyzer.analyzeSymbol('BTC/USDT', '1h');
    // const templates = strategyFactory.getStrategyTemplates();
    // console.log('Available strategy templates:', templates);
    
    // Graceful shutdown handler
    process.on('SIGINT', async () => {
      console.log('\n🛑 Shutting down Mission Control...');
      await analyzer.shutdown();
      sandbox.disableSecurityMeasures();
      process.exit(0);
    });
    
    process.on('SIGTERM', async () => {
      console.log('\n🛑 Shutting down Mission Control...');
      await analyzer.shutdown();
      sandbox.disableSecurityMeasures();
      process.exit(0);
    });
    
  } catch (error) {
    console.error('❌ Fatal error:', error.message);
    sandbox.disableSecurityMeasures();
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  MarketAnalyzer,
  StrategyFactory,
  SecuritySandbox
};