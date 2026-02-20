/**
 * Adaptive Strategy Factory
 * Main entry point for the strategy factory module
 */
const StrategyManager = require('./strategy-manager');
const StrategyOptimizer = require('./strategy-optimizer');
const Backtester = require('./backtester');

class StrategyFactory {
  constructor(config) {
    this.config = config;
    this.strategyManager = new StrategyManager(config);
    this.strategyOptimizer = new StrategyOptimizer(config);
    this.backtester = new Backtester(config);
  }

  /**
   * Create a new trading strategy
   * @param {Object} strategyTemplate - Strategy template configuration
   * @returns {Object} Created strategy
   */
  createStrategy(strategyTemplate) {
    return this.strategyManager.createStrategy(strategyTemplate);
  }

  /**
   * Optimize existing strategy parameters
   * @param {Object} strategy - Strategy to optimize
   * @param {Array} marketData - Historical market data for optimization
   * @returns {Object} Optimized strategy
   */
  optimizeStrategy(strategy, marketData) {
    return this.strategyOptimizer.optimize(strategy, marketData);
  }

  /**
   * Backtest a strategy against historical data
   * @param {Object} strategy - Strategy to backtest
   * @param {Array} marketData - Historical market data
   * @returns {Object} Backtest results
   */
  backtestStrategy(strategy, marketData) {
    return this.backtester.runBacktest(strategy, marketData);
  }

  /**
   * Get all available strategy templates
   * @returns {Array} List of strategy templates
   */
  getStrategyTemplates() {
    return this.strategyManager.getTemplates();
  }

  /**
   * Validate a strategy configuration
   * @param {Object} strategy - Strategy to validate
   * @returns {Object} Validation result
   */
  validateStrategy(strategy) {
    return this.strategyManager.validateStrategy(strategy);
  }
}

module.exports = StrategyFactory;