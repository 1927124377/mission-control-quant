/**
 * Auto Tuner
 * Automatically tunes strategy parameters based on performance analysis
 */
const _ = require('lodash');

class AutoTuner {
  constructor(config, strategyAnalyzer, modelIntegrator) {
    this.config = config;
    this.strategyAnalyzer = strategyAnalyzer;
    this.modelIntegrator = modelIntegrator;
    this.tuningHistory = [];
  }

  /**
   * Analyze strategy performance and suggest parameter adjustments
   * @param {Object} strategy - Strategy to analyze
   * @param {Array} performanceData - Historical performance data
   * @returns {Object} Tuning recommendations
   */
  async analyzeAndTune(strategy, performanceData) {
    try {
      // Analyze current performance
      const analysis = await this.strategyAnalyzer.analyzePerformance(strategy, performanceData);
      
      // Add strategy to analysis for parameter access
      analysis.strategy = strategy;
      
      // Identify underperforming parameters
      const problematicParams = this.identifyProblematicParameters(analysis);
      
      if (problematicParams.length === 0) {
        return {
          strategyId: strategy.id,
          tuned: false,
          message: 'Strategy performing optimally',
          recommendations: []
        };
      }

      // Generate tuning recommendations
      const recommendations = await this.generateRecommendations(strategy, problematicParams, analysis);
      
      // Apply recommendations if auto-tune is enabled
      let tunedStrategy = strategy;
      if (this.config.autoTune.enabled) {
        tunedStrategy = this.applyRecommendations(strategy, recommendations);
      }

      // Record tuning event
      this.recordTuningEvent({
        strategyId: strategy.id,
        originalStrategy: strategy,
        tunedStrategy: tunedStrategy,
        recommendations: recommendations,
        analysis: analysis,
        timestamp: Date.now()
      });

      return {
        strategyId: strategy.id,
        tuned: this.config.autoTune.enabled,
        tunedStrategy: tunedStrategy,
        recommendations: recommendations,
        analysis: analysis,
        confidence: this.calculateConfidence(recommendations, analysis)
      };
    } catch (error) {
      console.error('Auto-tuning failed:', error.message);
      throw error;
    }
  }

  /**
   * Identify parameters that are causing poor performance
   */
  identifyProblematicParameters(analysis) {
    const problematicParams = [];
    
    // Check for high drawdown
    if (analysis.metrics.maxDrawdown > this.config.thresholds.maxDrawdown) {
      problematicParams.push('riskManagement');
    }
    
    // Check for low win rate
    if (analysis.metrics.winRate < this.config.thresholds.minWinRate) {
      problematicParams.push('entrySignals');
    }
    
    // Check for low profit factor
    if (analysis.metrics.profitFactor < this.config.thresholds.minProfitFactor) {
      problematicParams.push('exitSignals');
    }
    
    // Check for poor Sharpe ratio
    if (analysis.metrics.sharpeRatio < this.config.thresholds.minSharpeRatio) {
      problematicParams.push('positionSizing');
    }
    
    return problematicParams;
  }

  /**
   * Generate tuning recommendations based on analysis
   */
  async generateRecommendations(strategy, problematicParams, analysis) {
    const recommendations = [];
    
    for (const param of problematicParams) {
      switch (param) {
        case 'riskManagement':
          recommendations.push({
            parameter: 'stopLoss',
            currentValue: strategy.parameters.stopLoss,
            recommendedValue: this.calculateOptimalStopLoss(analysis),
            reason: 'High drawdown detected',
            confidence: 0.8
          });
          recommendations.push({
            parameter: 'positionSize',
            currentValue: strategy.parameters.positionSize,
            recommendedValue: this.calculateOptimalPositionSize(analysis),
            reason: 'Risk management optimization',
            confidence: 0.7
          });
          break;
          
        case 'entrySignals':
          recommendations.push({
            parameter: 'rsiOversold',
            currentValue: strategy.parameters.rsiOversold,
            recommendedValue: this.calculateOptimalRsiLevel(analysis, 'oversold'),
            reason: 'Low win rate on buy signals',
            confidence: 0.6
          });
          break;
          
        case 'exitSignals':
          recommendations.push({
            parameter: 'takeProfit',
            currentValue: strategy.parameters.takeProfit,
            recommendedValue: this.calculateOptimalTakeProfit(analysis),
            reason: 'Low profit factor',
            confidence: 0.75
          });
          break;
          
        case 'positionSizing':
          recommendations.push({
            parameter: 'positionSize',
            currentValue: strategy.parameters.positionSize,
            recommendedValue: this.calculateOptimalPositionSizeForSharpe(analysis),
            reason: 'Poor risk-adjusted returns',
            confidence: 0.65
          });
          break;
      }
    }
    
    return recommendations;
  }

  /**
   * Apply recommendations to create a tuned strategy
   */
  applyRecommendations(strategy, recommendations) {
    const tunedStrategy = _.cloneDeep(strategy);
    
    for (const recommendation of recommendations) {
      if (recommendation.confidence >= this.config.autoTune.minConfidence) {
        tunedStrategy.parameters[recommendation.parameter] = recommendation.recommendedValue;
      }
    }
    
    // Update metadata
    tunedStrategy.metadata = {
      ...tunedStrategy.metadata,
      lastTuned: Date.now(),
      tuningVersion: ((tunedStrategy.metadata && tunedStrategy.metadata.tuningVersion) || 0) + 1,
      tuningRecommendations: recommendations
    };
    
    return tunedStrategy;
  }

  /**
   * Calculate optimal stop loss based on volatility and drawdown
   */
  calculateOptimalStopLoss(analysis) {
    const volatility = analysis.marketConditions.volatility;
    const currentStopLoss = analysis.strategy.parameters.stopLoss;
    
    // Adjust stop loss based on volatility (higher volatility = wider stop loss)
    const volatilityAdjustment = Math.min(volatility * 2, 0.1); // Cap at 10%
    
    // Adjust based on drawdown (higher drawdown = tighter stop loss)
    const drawdown = analysis.metrics.maxDrawdown;
    const drawdownAdjustment = Math.max(0.01, currentStopLoss - (drawdown - 0.05)); // Reduce if drawdown > 5%
    
    return Math.max(0.01, Math.min(0.1, (volatilityAdjustment + drawdownAdjustment) / 2));
  }

  /**
   * Calculate optimal position size based on performance
   */
  calculateOptimalPositionSize(analysis) {
    const winRate = analysis.metrics.winRate;
    const profitFactor = analysis.metrics.profitFactor;
    const currentSize = analysis.strategy.parameters.positionSize;
    
    // Increase position size if performance is good
    if (winRate > 0.6 && profitFactor > 2) {
      return Math.min(0.2, currentSize * 1.2);
    }
    // Decrease position size if performance is poor
    else if (winRate < 0.4 || profitFactor < 1.2) {
      return Math.max(0.01, currentSize * 0.8);
    }
    
    return currentSize;
  }

  /**
   * Calculate optimal RSI level for oversold conditions
   */
  calculateOptimalRsiLevel(analysis, type) {
    const currentLevel = type === 'oversold' 
      ? analysis.strategy.parameters.rsiOversold 
      : analysis.strategy.parameters.rsiOverbought;
    
    const winRate = analysis.metrics.winRate;
    
    if (type === 'oversold') {
      // If win rate is low, make oversold level more conservative (higher number)
      if (winRate < 0.4) {
        return Math.min(45, currentLevel + 5);
      }
      // If win rate is high, can be more aggressive (lower number)
      else if (winRate > 0.6) {
        return Math.max(25, currentLevel - 3);
      }
    } else {
      // Similar logic for overbought
      if (winRate < 0.4) {
        return Math.max(55, currentLevel - 5);
      } else if (winRate > 0.6) {
        return Math.min(75, currentLevel + 3);
      }
    }
    
    return currentLevel;
  }

  /**
   * Calculate optimal take profit based on profit factor
   */
  calculateOptimalTakeProfit(analysis) {
    const profitFactor = analysis.metrics.profitFactor;
    const currentTakeProfit = analysis.strategy.parameters.takeProfit;
    
    if (profitFactor < 1.5) {
      // Reduce take profit to capture more winning trades
      return Math.max(0.02, currentTakeProfit * 0.8);
    } else if (profitFactor > 2.5) {
      // Increase take profit to maximize gains
      return Math.min(0.2, currentTakeProfit * 1.2);
    }
    
    return currentTakeProfit;
  }

  /**
   * Calculate optimal position size for Sharpe ratio optimization
   */
  calculateOptimalPositionSizeForSharpe(analysis) {
    const sharpeRatio = analysis.metrics.sharpeRatio;
    const currentSize = analysis.strategy.parameters.positionSize;
    
    if (sharpeRatio < 1) {
      return Math.max(0.01, currentSize * 0.7);
    } else if (sharpeRatio > 2) {
      return Math.min(0.2, currentSize * 1.3);
    }
    
    return currentSize;
  }

  /**
   * Calculate confidence score for recommendations
   */
  calculateConfidence(recommendations, analysis) {
    const baseConfidence = recommendations.reduce((sum, rec) => sum + rec.confidence, 0) / recommendations.length;
    const performanceWeight = analysis.metrics.sharpeRatio > 1 ? 1.1 : 0.9;
    const dataQualityWeight = analysis.dataQuality.score > 0.8 ? 1.05 : 0.95;
    
    return Math.min(0.95, baseConfidence * performanceWeight * dataQualityWeight);
  }

  /**
   * Record tuning event in history
   */
  recordTuningEvent(event) {
    this.tuningHistory.push(event);
    
    // Keep only last 1000 events
    if (this.tuningHistory.length > 1000) {
      this.tuningHistory = this.tuningHistory.slice(-1000);
    }
  }

  /**
   * Get tuning history
   */
  getTuningHistory(limit = 100) {
    return this.tuningHistory.slice(-limit);
  }

  /**
   * Validate tuning configuration
   */
  validateConfig() {
    const { autoTune, thresholds } = this.config;
    
    if (autoTune.minConfidence < 0 || autoTune.minConfidence > 1) {
      throw new Error('minConfidence must be between 0 and 1');
    }
    
    if (thresholds.maxDrawdown <= 0 || thresholds.maxDrawdown >= 1) {
      throw new Error('maxDrawdown threshold must be between 0 and 1');
    }
    
    if (thresholds.minWinRate < 0 || thresholds.minWinRate > 1) {
      throw new Error('minWinRate threshold must be between 0 and 1');
    }
    
    if (thresholds.minProfitFactor < 0) {
      throw new Error('minProfitFactor threshold must be positive');
    }
    
    if (thresholds.minSharpeRatio < 0) {
      throw new Error('minSharpeRatio threshold must be positive');
    }
  }
}

module.exports = AutoTuner;