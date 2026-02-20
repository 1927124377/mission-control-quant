/**
 * Web Server for Mission Control
 * Serves the web interface and API endpoints
 */
const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');

class WebServer {
  constructor(config, marketAnalyzer, strategyFactory, orderExecutor, autoTuner) {
    this.config = config;
    this.marketAnalyzer = marketAnalyzer;
    this.strategyFactory = strategyFactory;
    this.orderExecutor = orderExecutor;
    this.autoTuner = autoTuner;
    this.app = express();
    this.setupMiddleware();
    this.setupRoutes();
  }

  setupMiddleware() {
    // Security middleware
    this.app.use(helmet());
    this.app.use(cors({
      origin: this.config.web.allowedOrigins || ['http://localhost:3000'],
      credentials: true
    }));
    
    // JSON parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true }));
    
    // Static files
    this.app.use(express.static(path.join(__dirname, '../../public')));
  }

  setupRoutes() {
    // API routes
    this.setupApiRoutes();
    
    // Serve frontend for all other routes
    this.app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, '../../public/index.html'));
    });
  }

  setupApiRoutes() {
    const apiRouter = express.Router();
    
    // Market Analysis endpoints
    apiRouter.get('/market/:symbol/:timeframe', async (req, res) => {
      try {
        const { symbol, timeframe } = req.params;
        const analysis = await this.marketAnalyzer.analyzeSymbol(symbol, timeframe);
        res.json(analysis);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // Strategy endpoints
    apiRouter.get('/strategies/templates', (req, res) => {
      try {
        const templates = this.strategyFactory.getStrategyTemplates();
        res.json(templates);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    apiRouter.post('/strategies', async (req, res) => {
      try {
        const strategy = this.strategyFactory.createStrategy(req.body);
        res.json(strategy);
      } catch (error) {
        res.status(400).json({ error: error.message });
      }
    });

    // Order execution endpoints
    apiRouter.post('/orders', async (req, res) => {
      try {
        const result = await this.orderExecutor.executeOrder(req.body);
        res.json(result);
      } catch (error) {
        res.status(400).json({ error: error.message });
      }
    });

    apiRouter.get('/orders/history', (req, res) => {
      try {
        const limit = parseInt(req.query.limit) || 100;
        const history = this.orderExecutor.getExecutionHistory(limit);
        res.json(history);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // Auto-tuning endpoints
    apiRouter.post('/tune', async (req, res) => {
      try {
        const { strategy, performanceData } = req.body;
        const result = await this.autoTuner.analyzeAndTune(strategy, performanceData);
        res.json(result);
      } catch (error) {
        res.status(400).json({ error: error.message });
      }
    });

    // Health check
    apiRouter.get('/health', (req, res) => {
      res.json({ 
        status: 'healthy', 
        timestamp: Date.now(),
        version: '1.0.0'
      });
    });

    this.app.use('/api/v1', apiRouter);
  }

  start() {
    const port = this.config.web.port || 3000;
    this.server = this.app.listen(port, () => {
      console.log(`🚀 Mission Control Web Server running on http://localhost:${port}`);
    });
    
    // Graceful shutdown
    process.on('SIGINT', () => this.shutdown());
    process.on('SIGTERM', () => this.shutdown());
  }

  async shutdown() {
    if (this.server) {
      this.server.close(() => {
        console.log('Web server shutdown complete');
      });
    }
  }
}

module.exports = WebServer;