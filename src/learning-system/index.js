/**
 * Learning & Evolution System
 * Main entry point for the learning system module
 */
const StrategyLearner = require('./strategy-learner');
const PerformanceAnalyzer = require('./performance-analyzer');
const KnowledgeBase = require('./knowledge-base');

class LearningSystem {
  constructor(config) {
    this.config = config;
    this.strategyLearner = new StrategyLearner(config);
    this.performanceAnalyzer = new PerformanceAnalyzer(config);
    this.knowledgeBase = new KnowledgeBase(config);
  }

  /**
   * Analyze strategy performance and generate insights
   * @param {Object} strategy - Strategy to analyze
   * @param {Array} executionResults - Execution results
   * @returns {Object} Analysis results
   */
  analyzeStrategyPerformance(strategy, executionResults) {
    return this.performanceAnalyzer.analyze(strategy, executionResults);
  }

  /**
   * Learn from market data and improve strategies
   * @param {Object} strategy - Strategy to improve
   * @param {Array} marketData - Market data for learning
   * @param {Array} executionResults - Historical execution results
   * @returns {Object} Improved strategy
   */
  learnAndImprove(strategy, marketData, executionResults) {
    return this.strategyLearner.learn(strategy, marketData, executionResults);
  }

  /**
   * Store knowledge in the knowledge base
   * @param {Object} knowledge - Knowledge to store
   */
  storeKnowledge(knowledge) {
    this.knowledgeBase.store(knowledge);
  }

  /**
   * Retrieve relevant knowledge from knowledge base
   * @param {Object} query - Query parameters
   * @returns {Array} Relevant knowledge
   */
  retrieveKnowledge(query) {
    return this.knowledgeBase.retrieve(query);
  }

  /**
   * Generate strategy recommendations
   * @param {Array} marketConditions - Current market conditions
   * @returns {Array} Strategy recommendations
   */
  generateRecommendations(marketConditions) {
    const relevantKnowledge = this.retrieveKnowledge({ marketConditions });
    return this.strategyLearner.generateRecommendations(relevantKnowledge, marketConditions);
  }
}

module.exports = LearningSystem;