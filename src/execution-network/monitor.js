/**
 * Execution Network Monitor
 * Real-time monitoring and alerting for trading execution
 */
const EventEmitter = require('events');

class ExecutionMonitor extends EventEmitter {
  constructor(config) {
    super();
    this.config = config;
    this.activeOrders = new Map();
    this.executionStats = {
      totalOrders: 0,
      successfulOrders: 0,
      failedOrders: 0,
      totalVolume: 0,
      latencyMetrics: []
    };
    this.alerts = [];
  }

  /**
   * Track an order execution
   */
  trackOrder(orderId, orderDetails) {
    this.activeOrders.set(orderId, {
      ...orderDetails,
      timestamp: Date.now(),
      status: 'pending'
    });
    
    // Emit order tracking event
    this.emit('orderTracked', { orderId, orderDetails });
  }

  /**
   * Update order status
   */
  updateOrderStatus(orderId, status, executionDetails = null) {
    const order = this.activeOrders.get(orderId);
    if (!order) {
      console.warn(`Order ${orderId} not found in active orders`);
      return;
    }

    order.status = status;
    order.lastUpdate = Date.now();
    
    if (executionDetails) {
      order.execution = executionDetails;
      
      // Update statistics
      this.updateExecutionStats(order, executionDetails);
      
      // Check for alerts
      this.checkAlerts(order, executionDetails);
    }
    
    // Emit status update
    this.emit('orderStatusUpdate', { orderId, status, executionDetails });
    
    // Remove completed orders from active tracking
    if (status === 'filled' || status === 'canceled' || status === 'rejected') {
      this.activeOrders.delete(orderId);
    }
  }

  /**
   * Update execution statistics
   */
  updateExecutionStats(order, executionDetails) {
    this.executionStats.totalOrders++;
    
    if (executionDetails.status === 'filled') {
      this.executionStats.successfulOrders++;
      this.executionStats.totalVolume += executionDetails.executedQuantity;
    } else {
      this.executionStats.failedOrders++;
    }
    
    // Calculate latency
    const latency = Date.now() - order.timestamp;
    this.executionStats.latencyMetrics.push(latency);
    
    // Keep only last 1000 latency measurements
    if (this.executionStats.latencyMetrics.length > 1000) {
      this.executionStats.latencyMetrics = this.executionStats.latencyMetrics.slice(-1000);
    }
  }

  /**
   * Check for alerts based on execution performance
   */
  checkAlerts(order, executionDetails) {
    const alerts = [];
    
    // Latency alert
    const latency = Date.now() - order.timestamp;
    if (latency > this.config.monitoring.latencyThresholdMs) {
      alerts.push({
        type: 'high_latency',
        message: `Order execution latency too high: ${latency}ms`,
        orderId: order.orderId,
        severity: 'warning'
      });
    }
    
    // Slippage alert
    if (executionDetails.slippage && Math.abs(executionDetails.slippage) > this.config.monitoring.slippageThreshold) {
      alerts.push({
        type: 'high_slippage',
        message: `High slippage detected: ${executionDetails.slippage * 100}%`,
        orderId: order.orderId,
        severity: 'warning'
      });
    }
    
    // Fill rate alert
    const fillRate = executionDetails.executedQuantity / executionDetails.quantity;
    if (fillRate < this.config.monitoring.minFillRate) {
      alerts.push({
        type: 'low_fill_rate',
        message: `Low fill rate: ${(fillRate * 100).toFixed(2)}%`,
        orderId: order.orderId,
        severity: 'warning'
      });
    }
    
    // Emit alerts
    alerts.forEach(alert => {
      this.alerts.push({ ...alert, timestamp: Date.now() });
      this.emit('alert', alert);
    });
  }

  /**
   * Get current execution statistics
   */
  getExecutionStats() {
    const latencyMetrics = this.executionStats.latencyMetrics;
    const avgLatency = latencyMetrics.length > 0 
      ? latencyMetrics.reduce((sum, lat) => sum + lat, 0) / latencyMetrics.length 
      : 0;
    
    const successRate = this.executionStats.totalOrders > 0 
      ? (this.executionStats.successfulOrders / this.executionStats.totalOrders) * 100 
      : 0;
    
    return {
      ...this.executionStats,
      avgLatency,
      successRate,
      activeOrders: this.activeOrders.size
    };
  }

  /**
   * Get recent alerts
   */
  getRecentAlerts(limit = 10) {
    return this.alerts.slice(-limit).reverse();
  }

  /**
   * Clear old alerts
   */
  clearOldAlerts(maxAgeMs = 3600000) { // 1 hour default
    const now = Date.now();
    this.alerts = this.alerts.filter(alert => now - alert.timestamp < maxAgeMs);
  }

  /**
   * Shutdown monitor
   */
  shutdown() {
    this.activeOrders.clear();
    this.alerts = [];
    this.executionStats = {
      totalOrders: 0,
      successfulOrders: 0,
      failedOrders: 0,
      totalVolume: 0,
      latencyMetrics: []
    };
    
    console.log('Execution monitor shutdown complete');
  }
}

module.exports = ExecutionMonitor;