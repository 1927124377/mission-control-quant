/**
 * Backtester
 * Handles backtesting of trading strategies against historical market data
 */
const _ = require('lodash');

class Backtester {
  constructor(config) {
    this.config = config;
    this.validateConfig();
  }

  validateConfig() {
    const { initialCapital, riskPerTrade, maxDrawdown } = this.config.backtesting;
    
    if (initialCapital <= 0) {
      throw new Error('Initial capital must be positive');
    }
    if (riskPerTrade <= 0 || riskPerTrade >= 1) {
      throw new Error('Risk per trade must be between 0 and 1');
    }
    if (maxDrawdown <= 0 || maxDrawdown >= 1) {
      throw new Error('Max drawdown must be between 0 and 1');
    }
  }

  /**
   * Run backtest on a strategy with historical market data
   * @param {Object} strategy - Strategy to backtest
   * @param {Array} marketData - Historical market data
   * @returns {Object} Backtest results
   */
  runBacktest(strategy, marketData) {
    // Validate inputs
    const validation = this.validateStrategy(strategy);
    if (!validation.isValid) {
      throw new Error(`Invalid strategy: ${validation.errors.join(', ')}`);
    }

    if (!Array.isArray(marketData) || marketData.length === 0) {
      throw new Error('Market data must be a non-empty array');
    }

    // Generate signals based on strategy
    const signals = this.generateSignals(strategy, marketData);

    // Execute trades based on signals
    const trades = this.executeTrades(signals, marketData);

    // Calculate equity curve
    const equityCurve = this.calculateEquityCurve(trades, marketData);

    // Calculate performance metrics
    const performance = this.calculatePerformanceMetrics(trades, equityCurve, marketData);

    return {
      strategyId: strategy.id,
      strategyName: strategy.name,
      totalReturn: performance.totalReturn,
      sharpeRatio: performance.sharpeRatio,
      maxDrawdown: performance.maxDrawdown,
      winRate: performance.winRate,
      profitFactor: performance.profitFactor,
      trades: trades,
      equityCurve: equityCurve,
      metadata: {
        startDate: marketData[0].timestamp,
        endDate: marketData[marketData.length - 1].timestamp,
        totalBars: marketData.length,
        totalTrades: trades.length
      }
    };
  }

  /**
   * Generate trading signals based on strategy logic
   */
  generateSignals(strategy, marketData) {
    const signals = [];
    
    // For now, return mock signals since we don't have real strategy logic implemented
    // In a real implementation, this would call strategy.logic(marketData, strategy.parameters)
    for (let i = 0; i < marketData.length; i++) {
      // Simple mock signal generation
      if (i % 20 === 0) {
        signals.push({
          timestamp: marketData[i].timestamp,
          type: 'buy',
          price: marketData[i].close,
          size: 0.1,
          reason: 'mock_signal'
        });
      } else if (i % 30 === 0) {
        signals.push({
          timestamp: marketData[i].timestamp,
          type: 'sell',
          price: marketData[i].close,
          size: 0.1,
          reason: 'mock_signal'
        });
      }
    }
    
    return signals;
  }

  /**
   * Execute trades based on signals
   */
  executeTrades(signals, marketData) {
    const trades = [];
    let position = 0;
    let entryPrice = 0;
    let capital = this.config.backtesting.initialCapital;

    for (const signal of signals) {
      if (signal.type === 'buy' && position === 0) {
        // Enter long position
        const positionSize = capital * this.config.backtesting.riskPerTrade;
        const quantity = positionSize / signal.price;
        
        trades.push({
          timestamp: signal.timestamp,
          type: 'buy',
          price: signal.price,
          quantity: quantity,
          value: positionSize,
          pnl: 0,
          duration: 0
        });
        
        position = quantity;
        entryPrice = signal.price;
        
      } else if (signal.type === 'sell' && position > 0) {
        // Exit long position
        const exitValue = position * signal.price;
        const entryValue = position * entryPrice;
        const pnl = exitValue - entryValue;
        
        trades.push({
          timestamp: signal.timestamp,
          type: 'sell',
          price: signal.price,
          quantity: position,
          value: exitValue,
          pnl: pnl,
          duration: signal.timestamp - trades[trades.length - 1].timestamp
        });
        
        capital += pnl;
        position = 0;
        entryPrice = 0;
      }
    }
    
    return trades;
  }

  /**
   * Calculate equity curve from trades
   */
  calculateEquityCurve(trades, marketData) {
    const equityCurve = [];
    let capital = this.config.backtesting.initialCapital;
    let tradeIndex = 0;
    
    for (let i = 0; i < marketData.length; i++) {
      // Apply any trades that occurred at this timestamp
      while (tradeIndex < trades.length && trades[tradeIndex].timestamp <= marketData[i].timestamp) {
        if (trades[tradeIndex].type === 'sell') {
          capital += trades[tradeIndex].pnl;
        }
        tradeIndex++;
      }
      
      equityCurve.push({
        timestamp: marketData[i].timestamp,
        equity: capital
      });
    }
    
    return equityCurve;
  }

  /**
   * Calculate performance metrics
   */
  calculatePerformanceMetrics(trades, equityCurve, marketData) {
    if (trades.length === 0) {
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
    const initialCapital = this.config.backtesting.initialCapital;
    const finalEquity = equityCurve[equityCurve.length - 1].equity;
    const totalReturn = ((finalEquity - initialCapital) / initialCapital) * 100;

    // Win rate
    const winningTrades = trades.filter(t => t.pnl > 0).length;
    const winRate = trades.length > 0 ? winningTrades / trades.length : 0;

    // Profit factor
    const grossProfit = trades.filter(t => t.pnl > 0).reduce((sum, t) => sum + t.pnl, 0);
    const grossLoss = Math.abs(trades.filter(t => t.pnl < 0).reduce((sum, t) => sum + t.pnl, 0));
    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? Infinity : 0;

    // Max drawdown
    let peak = equityCurve[0].equity;
    let maxDrawdown = 0;
    for (const point of equityCurve) {
      if (point.equity > peak) {
        peak = point.equity;
      } else {
        const drawdown = (peak - point.equity) / peak;
        maxDrawdown = Math.max(maxDrawdown, drawdown);
      }
    }

    // Sharpe ratio (simplified)
    const returns = [];
    for (let i = 1; i < equityCurve.length; i++) {
      const dailyReturn = (equityCurve[i].equity - equityCurve[i-1].equity) / equityCurve[i-1].equity;
      returns.push(dailyReturn);
    }
    
    const avgReturn = returns.length > 0 ? returns.reduce((a, b) => a + b, 0) / returns.length : 0;
    const stdDev = returns.length > 1 ? Math.sqrt(returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / (returns.length - 1)) : 0;
    const sharpeRatio = stdDev > 0 ? avgReturn / stdDev : 0;

    // Average trade duration
    const completedTrades = trades.filter(t => t.type === 'sell');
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
   * Validate strategy configuration
   */
  validateStrategy(strategy) {
    const errors = [];

    if (!strategy.id) {
      errors.push('Strategy must have an id');
    }
    if (!strategy.name) {
      errors.push('Strategy must have a name');
    }
    if (!strategy.type) {
      errors.push('Strategy must have a type');
    }
    if (!strategy.parameters) {
      errors.push('Strategy must have parameters');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

module.exports = Backtester;