/**
 * Strategy Manager
 * Handles strategy creation, validation, and template management
 */
const _ = require('lodash');

class StrategyManager {
  constructor(config) {
    this.config = config;
    this.templates = this.getStrategyTemplates();
  }

  /**
   * Get all available strategy templates
   * @returns {Array} Strategy templates
   */
  getStrategyTemplates() {
    return [
      {
        name: 'moving-average-crossover',
        description: 'Simple moving average crossover strategy',
        type: 'technical-indicator',
        defaultParameters: {
          fastPeriod: 12,
          slowPeriod: 26,
          stopLoss: 0.05,
          takeProfit: 0.1
        },
        parameterDefinitions: {
          fastPeriod: { type: 'number', min: 5, max: 50, step: 1 },
          slowPeriod: { type: 'number', min: 20, max: 200, step: 1 },
          stopLoss: { type: 'number', min: 0.01, max: 0.1, step: 0.01 },
          takeProfit: { type: 'number', min: 0.02, max: 0.2, step: 0.01 }
        },
        logic: (marketData, parameters) => {
          // Placeholder logic
          return [];
        }
      },
      {
        name: 'rsi-strategy',
        description: 'RSI-based mean reversion strategy',
        type: 'technical-indicator',
        defaultParameters: {
          rsiPeriod: 14,
          overboughtLevel: 70,
          oversoldLevel: 30,
          stopLoss: 0.03,
          takeProfit: 0.08
        },
        parameterDefinitions: {
          rsiPeriod: { type: 'number', min: 2, max: 30, step: 1 },
          overboughtLevel: { type: 'number', min: 60, max: 90, step: 1 },
          oversoldLevel: { type: 'number', min: 10, max: 40, step: 1 },
          stopLoss: { type: 'number', min: 0.01, max: 0.1, step: 0.01 },
          takeProfit: { type: 'number', min: 0.02, max: 0.2, step: 0.01 }
        },
        logic: (marketData, parameters) => {
          // Placeholder logic
          return [];
        }
      },
      {
        name: 'bollinger-bands',
        description: 'Bollinger Bands breakout strategy',
        type: 'technical-indicator',
        defaultParameters: {
          bbPeriod: 20,
          bbStdDev: 2,
          stopLoss: 0.04,
          takeProfit: 0.12
        },
        parameterDefinitions: {
          bbPeriod: { type: 'number', min: 10, max: 50, step: 1 },
          bbStdDev: { type: 'number', min: 1, max: 4, step: 0.1 },
          stopLoss: { type: 'number', min: 0.01, max: 0.1, step: 0.01 },
          takeProfit: { type: 'number', min: 0.02, max: 0.2, step: 0.01 }
        },
        logic: (marketData, parameters) => {
          // Placeholder logic
          return [];
        }
      }
    ];
  }

  /**
   * Create a new strategy from a template
   * @param {Object} templateConfig - Template configuration
   * @returns {Object} Created strategy
   */
  createStrategy(templateConfig) {
    const { templateName, parameters = {}, riskSettings = {} } = templateConfig;

    // Find the template
    const template = this.templates.find(t => t.name === templateName);
    if (!template) {
      throw new Error(`Template not found: ${templateName}`);
    }

    // Merge parameters with defaults
    const finalParameters = { ...template.defaultParameters, ...parameters };

    // Create strategy instance
    const strategy = {
      id: this.generateStrategyId(),
      name: template.name,
      description: template.description,
      type: template.type,
      parameters: finalParameters,
      riskSettings: { 
        maxPositionSize: 0.1,
        maxDailyLoss: 0.02,
        correlationLimit: 0.8,
        ...riskSettings 
      },
      createdAt: Date.now(),
      version: '1.0.0',
      status: 'active',
      logic: template.logic
    };

    return strategy;
  }

  /**
   * Get all available strategy templates
   * @returns {Array} Strategy templates
   */
  getTemplates() {
    return this.templates.map(template => ({
      name: template.name,
      description: template.description,
      type: template.type,
      defaultParameters: template.defaultParameters,
      parameterDefinitions: template.parameterDefinitions
    }));
  }

  /**
   * Validate a complete strategy configuration
   * @param {Object} strategy - Strategy to validate
   * @returns {Object} Validation result
   */
  validateStrategy(strategy) {
    const errors = [];

    // Basic validation
    if (!strategy.name) errors.push('Strategy must have a name');
    if (!strategy.type) errors.push('Strategy must have a type');
    if (!strategy.parameters) errors.push('Strategy must have parameters');
    if (!strategy.logic) errors.push('Strategy must have a logic function');

    // Risk settings validation
    if (strategy.riskSettings) {
      if (strategy.riskSettings.maxPositionSize <= 0 || strategy.riskSettings.maxPositionSize > 1) {
        errors.push('Max position size must be between 0 and 1');
      }
      if (strategy.riskSettings.maxDailyLoss <= 0 || strategy.riskSettings.maxDailyLoss >= 1) {
        errors.push('Max daily loss must be between 0 and 1');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Generate a unique strategy ID
   * @returns {string} Unique strategy ID
   */
  generateStrategyId() {
    return `strat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

module.exports = StrategyManager;