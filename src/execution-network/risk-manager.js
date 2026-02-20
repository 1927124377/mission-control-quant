/**
 * Risk Manager
 * Handles real-time risk management for trading execution
 */
const _ = require('lodash');

class RiskManager {
  constructor(config) {
    this.config = config;
    this.activePositions = new Map();
    this.dailyPnL = 0;
    this.maxDailyLoss = config.risk.maxDailyLoss;
    this.positionLimits = config.risk.positionLimits;
    this.correlationMatrix = new Map();
  }

  /**
   * Check if a new order can be executed based on risk limits
   * @param {Object} order - Order to validate
   * @param {Object} marketData - Current market data
   * @returns {Object} Risk check result
   */
  canExecuteOrder(order, marketData) {
    const riskChecks = {
      dailyLossLimit: this.checkDailyLossLimit(),
      positionLimit: this.checkPositionLimit(order.symbol),
      exposureLimit: this.checkExposureLimit(order),
      correlationRisk: this.checkCorrelationRisk(order.symbol),
      volatilityRisk: this.checkVolatilityRisk(marketData),
      liquidityRisk: this.checkLiquidityRisk(marketData)
    };

    const passed = Object.values(riskChecks).every(check => check.passed);
    
    return {
      canExecute: passed,
      checks: riskChecks,
      timestamp: Date.now()
    };
  }

  /**
   * Check daily loss limit
   */
  checkDailyLossLimit() {
    const currentLoss = Math.min(0, this.dailyPnL);
    const withinLimit = Math.abs(currentLoss) < this.maxDailyLoss;
    
    return {
      passed: withinLimit,
      currentValue: currentLoss,
      limit: this.maxDailyLoss,
      reason: withinLimit ? 'OK' : 'Daily loss limit exceeded'
    };
  }

  /**
   * Check position size limit for a symbol
   */
  checkPositionLimit(symbol) {
    const currentPosition = this.activePositions.get(symbol) || 0;
    const positionLimit = this.positionLimits[symbol] || this.positionLimits.default;
    const newPositionSize = Math.abs(currentPosition) + 1; // Simplified
    
    const withinLimit = newPositionSize <= positionLimit;
    
    return {
      passed: withinLimit,
      currentValue: currentPosition,
      limit: positionLimit,
      reason: withinLimit ? 'OK' : 'Position limit exceeded'
    };
  }

  /**
   * Check total exposure limit
   */
  checkExposureLimit(order) {
    // Calculate total portfolio exposure
    let totalExposure = 0;
    for (const [symbol, position] of this.activePositions) {
      totalExposure += Math.abs(position);
    }
    
    const newExposure = totalExposure + 1; // Simplified
    const exposureLimit = this.config.risk.maxTotalExposure;
    const withinLimit = newExposure <= exposureLimit;
    
    return {
      passed: withinLimit,
      currentValue: totalExposure,
      limit: exposureLimit,
      reason: withinLimit ? 'OK' : 'Total exposure limit exceeded'
    };
  }

  /**
   * Check correlation risk with existing positions
   */
  checkCorrelationRisk(symbol) {
    // In a real implementation, this would calculate actual correlations
    // For now, we'll use a simple check
    const hasHighlyCorrelatedPositions = false;
    const correlationThreshold = this.config.risk.maxCorrelation;
    
    return {
      passed: !hasHighlyCorrelatedPositions,
      currentValue: 0,
      limit: correlationThreshold,
      reason: hasHighlyCorrelatedPositions ? 'High correlation risk detected' : 'OK'
    };
  }

  /**
   * Check volatility risk
   */
  checkVolatilityRisk(marketData) {
    const volatility = marketData.volatility || 0;
    const volatilityLimit = this.config.risk.maxVolatility;
    const withinLimit = volatility <= volatilityLimit;
    
    return {
      passed: withinLimit,
      currentValue: volatility,
      limit: volatilityLimit,
      reason: withinLimit ? 'OK' : 'Volatility too high'
    };
  }

  /**
   * Check liquidity risk
   */
  checkLiquidityRisk(marketData) {
    const liquidity = marketData.liquidity || 0;
    const liquidityLimit = this.config.risk.minLiquidity;
    const withinLimit = liquidity >= liquidityLimit;
    
    return {
      passed: withinLimit,
      currentValue: liquidity,
      limit: liquidityLimit,
      reason: withinLimit ? 'OK' : 'Insufficient liquidity'
    };
  }

  /**
   * Update position after order execution
   */
  updatePosition(symbol, quantity, price) {
    const current = this.activePositions.get(symbol) || 0;
    const newPosition = current + quantity;
    
    if (newPosition === 0) {
      this.activePositions.delete(symbol);
    } else {
      this.activePositions.set(symbol, newPosition);
    }
    
    // Update PnL if closing position
    if (current !== 0 && Math.sign(current) !== Math.sign(newPosition)) {
      // Position closed or reversed
      const realizedPnL = this.calculateRealizedPnL(symbol, quantity, price);
      this.dailyPnL += realizedPnL;
    }
  }

  /**
   * Calculate realized PnL from position change
   */
  calculateRealizedPnL(symbol, quantity, price) {
    // Simplified calculation
    return quantity * price * 0.01; // Mock PnL
  }

  /**
   * Get current risk status
   */
  getRiskStatus() {
    return {
      activePositions: Object.fromEntries(this.activePositions),
      dailyPnL: this.dailyPnL,
      maxDailyLoss: this.maxDailyLoss,
      positionLimits: this.positionLimits,
      timestamp: Date.now()
    };
  }

  /**
   * Reset daily PnL (called at end of day)
   */
  resetDailyPnL() {
    this.dailyPnL = 0;
  }
}

module.exports = RiskManager;