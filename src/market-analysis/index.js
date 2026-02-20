/**
 * Intelligent Market Analysis Engine
 * Main entry point for market analysis functionality
 */
const MarketDataCollector = require('./MarketDataCollector');
const TechnicalAnalyzer = require('./TechnicalAnalyzer');
const RiskAssessor = require('./RiskAssessor');
const MarketSentimentAnalyzer = require('./MarketSentimentAnalyzer');

class MarketAnalysisEngine {
  constructor(config) {
    this.config = config;
    this.dataCollector = new MarketDataCollector(config);
    this.technicalAnalyzer = new TechnicalAnalyzer(config);
    this.riskAssessor = new RiskAssessor(config);
    this.sentimentAnalyzer = new MarketSentimentAnalyzer(config);
    
    this.isRunning = false;
  }

  async initialize() {
    try {
      await this.dataCollector.initialize();
      console.log('Market Analysis Engine initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize Market Analysis Engine:', error);
      throw error;
    }
  }

  async start() {
    if (this.isRunning) {
      return;
    }
    
    this.isRunning = true;
    await this.initialize();
    
    // Start continuous analysis loop
    this.analysisLoop = setInterval(async () => {
      try {
        await this.analyzeMarkets();
      } catch (error) {
        console.error('Error in market analysis loop:', error);
      }
    }, this.config.marketData.updateIntervalMs);
    
    console.log('Market Analysis Engine started');
  }

  async stop() {
    if (!this.isRunning) {
      return;
    }
    
    this.isRunning = false;
    if (this.analysisLoop) {
      clearInterval(this.analysisLoop);
    }
    
    await this.dataCollector.cleanup();
    console.log('Market Analysis Engine stopped');
  }

  async analyzeMarkets() {
    const results = {};
    
    // Get current market data
    const marketData = await this.dataCollector.getMarketData();
    
    // Analyze each symbol
    for (const [symbol, data] of Object.entries(marketData)) {
      try {
        const technicalIndicators = this.technicalAnalyzer.analyze(data);
        const riskAssessment = this.riskAssessor.assess(symbol, data, technicalIndicators);
        const sentiment = this.sentimentAnalyzer.analyze(symbol, data);
        
        results[symbol] = {
          timestamp: Date.now(),
          symbol,
          marketData: data,
          technicalIndicators,
          riskAssessment,
          sentiment,
          overallScore: this.calculateOverallScore(technicalIndicators, riskAssessment, sentiment)
        };
      } catch (error) {
        console.error(`Error analyzing ${symbol}:`, error);
        results[symbol] = { error: error.message };
      }
    }
    
    return results;
  }

  calculateOverallScore(technical, risk, sentiment) {
    // Weighted scoring system
    const weights = {
      technical: 0.4,
      risk: 0.3,
      sentiment: 0.3
    };
    
    const technicalScore = this.normalizeScore(technical.overallSignal || 0);
    const riskScore = this.normalizeScore(risk.score || 0);
    const sentimentScore = this.normalizeScore(sentiment.score || 0);
    
    return (technicalScore * weights.technical + 
            riskScore * weights.risk + 
            sentimentScore * weights.sentiment) * 100;
  }

  normalizeScore(score) {
    // Normalize score to 0-1 range
    return Math.max(0, Math.min(1, (score + 1) / 2));
  }

  async getAnalysisResults() {
    return await this.analyzeMarkets();
  }
}

module.exports = MarketAnalysisEngine;