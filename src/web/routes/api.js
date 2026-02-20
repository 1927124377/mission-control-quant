/**
 * API Routes for Mission Control Web Interface
 */
const express = require('express');
const router = express.Router();

// Import core modules
const { MarketAnalyzer } = require('../../market-analysis');
const { StrategyFactory } = require('../../strategy-factory');
const { OrderExecutor } = require('../../execution-network/order-executor');

// Initialize core modules (these would be shared instances in production)
let marketAnalyzer;
let strategyFactory;
let orderExecutor;

// Initialize modules on first request
async function initializeModules() {
  if (!marketAnalyzer) {
    marketAnalyzer = new MarketAnalyzer();
  }
  if (!strategyFactory) {
    strategyFactory = new StrategyFactory(require('../../config/strategy-factory.config'));
  }
  // Note: OrderExecutor requires exchange connectors, which we'll mock for now
}

/**
 * GET /api/market/analysis/:symbol
 * Get market analysis for a symbol
 */
router.get('/market/analysis/:symbol', async (req, res) => {
  try {
    await initializeModules();
    const { symbol } = req.params;
    const timeframe = req.query.timeframe || '1h';
    
    const analysis = await marketAnalyzer.analyzeSymbol(symbol, timeframe);
    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    console.error('Market analysis API error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/strategies/templates
 * Get all available strategy templates
 */
router.get('/strategies/templates', async (req, res) => {
  try {
    await initializeModules();
    const templates = strategyFactory.getStrategyTemplates();
    res.json({
      success: true,
      data: templates
    });
  } catch (error) {
    console.error('Strategy templates API error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/strategies/create
 * Create a new strategy from template
 */
router.post('/strategies/create', async (req, res) => {
  try {
    await initializeModules();
    const { templateName, parameters, riskSettings } = req.body;
    
    if (!templateName) {
      return res.status(400).json({
        success: false,
        error: 'templateName is required'
      });
    }

    const strategy = strategyFactory.createStrategy({
      templateName,
      parameters,
      riskSettings
    });

    res.json({
      success: true,
      data: strategy
    });
  } catch (error) {
    console.error('Strategy creation API error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/orders/execute
 * Execute a trading order
 */
router.post('/orders/execute', async (req, res) => {
  try {
    // For demo purposes, we'll return a mock response
    // In production, this would use the real OrderExecutor
    const { symbol, side, type, quantity, price } = req.body;
    
    if (!symbol || !side || !type || !quantity) {
      return res.status(400).json({
        success: false,
        error: 'Required fields: symbol, side, type, quantity'
      });
    }

    const mockResult = {
      orderId: `mock_${Date.now()}`,
      symbol,
      side,
      type,
      quantity,
      price: price || null,
      status: 'executed',
      timestamp: Date.now()
    };

    res.json({
      success: true,
      data: mockResult
    });
  } catch (error) {
    console.error('Order execution API error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/system/status
 * Get system status and health check
 */
router.get('/system/status', async (req, res) => {
  try {
    const status = {
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      nodeVersion: process.version,
      modules: {
        marketAnalysis: marketAnalyzer ? 'active' : 'inactive',
        strategyFactory: strategyFactory ? 'active' : 'inactive',
        orderExecution: orderExecutor ? 'active' : 'inactive'
      },
      timestamp: Date.now()
    };

    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    console.error('System status API error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;