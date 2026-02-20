/**
 * Strategy Analyzer
 * Analyzes strategy performance and identifies areas for improvement
 */
const _ = require('lodash');

class StrategyAnalyzer {
  constructor(config) {
    this.config = config;
    this.performanceMetrics = [
      'totalReturn',
      'sharpeRatio', 
      'maxDrawdown',
      'winRate',
      'profitFactor',
      'avgTradeDuration'
    ];
  }

  /**
   * Analyze strategy performance against benchmarks
   * @param {Object} strategy - Strategy to analyze
   * @param {Array} performanceData - Historical performance data
   * @returns {Object} Analysis results
   */
  async analyzePerformance(strategy, performanceData) {
    const analysis = {
      strategyId: strategy.id,
      timestamp: Date.now(),
      metrics: {},
      marketConditions: {},
      weaknesses: [],
      strengths: [],
      recommendations: [],
      dataQuality: {
        completeness: 0,
        consistency: 0,
        score: 0
      }
    };

    // Calculate performance metrics
    analysis.metrics = this.calculatePerformanceMetrics(performanceData);
    
    // Assess market conditions during the period
    analysis.marketConditions = this.assessMarketConditions(performanceData);
    
    // Evaluate data quality
    analysis.dataQuality = this.evaluateDataQuality(performanceData);
    
    // Identify weaknesses and strengths
    this.identifyWeaknessesAndStrengths(analysis);
    
    // Generate improvement recommendations
    this.generateRecommendations(analysis);
    
    return analysis;
  }

  /**
   * Calculate performance metrics from historical data
   */
  calculatePerformanceMetrics(performanceData) {
    if (!performanceData || performanceData.length === 0) {
      return {
        totalReturn: 0,
        sharpeRatio: 0,
        maxDrawdown: 0,
        winRate: 0,
        profitFactor: 0,
        avgTradeDuration: 0
      };
    }

    // Total return
    const initialCapital = performanceData[0].equity;
    const finalEquity = performanceData[performanceData.length - 1].equity;
    const totalReturn = ((finalEquity - initialCapital) / initialCapital) * 100;

    // Win rate
    const trades = performanceData.flatMap(data => data.trades || []);
    const winningTrades = trades.filter(trade => trade.pnl > 0).length;
    const winRate = trades.length > 0 ? winningTrades / trades.length : 0;

    // Profit factor
    const grossProfit = trades.filter(t => t.pnl > 0).reduce((sum, t) => sum + t.pnl, 0);
    const grossLoss = Math.abs(trades.filter(t => t.pnl < 0).reduce((sum, t) => sum + t.pnl, 0));
    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? Infinity : 0;

    // Max drawdown
    let peak = performanceData[0].equity;
    let maxDrawdown = 0;
    for (const point of performanceData) {
      if (point.equity > peak) {
        peak = point.equity;
      } else {
        const drawdown = (peak - point.equity) / peak;
        maxDrawdown = Math.max(maxDrawdown, drawdown);
      }
    }

    // Sharpe ratio (simplified)
    const returns = [];
    for (let i = 1; i < performanceData.length; i++) {
      const dailyReturn = (performanceData[i].equity - performanceData[i-1].equity) / performanceData[i-1].equity;
      returns.push(dailyReturn);
    }
    
    const avgReturn = returns.length > 0 ? returns.reduce((a, b) => a + b, 0) / returns.length : 0;
    const stdDev = returns.length > 1 ? Math.sqrt(returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / (returns.length - 1)) : 0;
    const sharpeRatio = stdDev > 0 ? avgReturn / stdDev : 0;

    // Average trade duration
    const completedTrades = trades.filter(t => t.duration);
    const avgTradeDuration = completedTrades.length > 0 
      ? completedTrades.reduce((sum, t) => sum + t.duration, 0) / completedTrades.length 
      : 0;

    return {
      totalReturn,
      sharpeRatio,
      maxDrawdown,
      winRate,
      profitFactor,
      avgTradeDuration
    };
  }

  /**
   * Assess market conditions during the performance period
   */
  assessMarketConditions(performanceData) {
    // This would integrate with market analysis engine
    // For now, return mock values
    return {
      volatility: 0.02,
      trend: 'sideways',
      liquidity: 'high',
      correlation: 0.3
    };
  }

  /**
   * Evaluate data quality
   */
  evaluateDataQuality(performanceData) {
    const completeness = performanceData.length > 0 ? 1.0 : 0.0;
    const consistency = 1.0; // Assume consistent for now
    
    return {
      completeness,
      consistency,
      score: (completeness + consistency) / 2
    };
  }

  /**
   * Identify weaknesses and strengths based on performance metrics
   */
  identifyWeaknessesAndStrengths(analysis) {
    const { metrics } = analysis;

    // Check for weaknesses
    if (metrics.maxDrawdown > 0.1) {
      analysis.weaknesses.push('High drawdown risk');
    }
    if (metrics.winRate < 0.5) {
      analysis.weaknesses.push('Low win rate');
    }
    if (metrics.profitFactor < 1.5) {
      analysis.weaknesses.push('Poor profit factor');
    }
    if (metrics.sharpeRatio < 1) {
      analysis.weaknesses.push('Low risk-adjusted returns');
    }

    // Check for strengths
    if (metrics.maxDrawdown < 0.05) {
      analysis.strengths.push('Excellent risk control');
    }
    if (metrics.winRate > 0.6) {
      analysis.strengths.push('High win rate');
    }
    if (metrics.profitFactor > 2) {
      analysis.strengths.push('Strong profit factor');
    }
    if (metrics.sharpeRatio > 2) {
      analysis.strengths.push('Excellent risk-adjusted returns');
    }
  }

  /**
   * Generate improvement recommendations
   */
  generateRecommendations(analysis) {
    if (analysis.weaknesses.includes('High drawdown risk')) {
      analysis.recommendations.push({
        type: 'risk_management',
        action: 'Reduce position size and tighten stop loss',
        priority: 'high'
      });
    }
    
    if (analysis.weaknesses.includes('Low win rate')) {
      analysis.recommendations.push({
        type: 'entry_signals',
        action: 'Refine entry criteria and add additional filters',
        priority: 'medium'
      });
    }
    
    if (analysis.weaknesses.includes('Poor profit factor')) {
      analysis.recommendations.push({
        type: 'exit_signals',
        action: 'Optimize take profit levels and trailing stops',
        priority: 'medium'
      });
    }
    
    if (analysis.weaknesses.includes('Low risk-adjusted returns')) {
      analysis.recommendations.push({
        type: 'position_sizing',
        action: 'Implement dynamic position sizing based on volatility',
        priority: 'low'
      });
    }
  }
}

module.exports = StrategyAnalyzer;