/**
 * Technical Indicators Calculator
 * Implements various technical analysis indicators
 */
const _ = require('lodash');

class Indicators {
  constructor(config) {
    this.config = config;
  }

  // Simple Moving Average
  sma(data, period) {
    if (data.length < period) return [];
    
    const result = [];
    for (let i = period - 1; i < data.length; i++) {
      const slice = data.slice(i - period + 1, i + 1);
      const sum = slice.reduce((acc, val) => acc + val.close, 0);
      result.push(sum / period);
    }
    return result;
  }

  // Exponential Moving Average
  ema(data, period) {
    if (data.length < period) return [];
    
    const k = 2 / (period + 1);
    const result = [];
    
    // Start with SMA for the first value
    const smaValues = this.sma(data, period);
    result.push(smaValues[0]);
    
    for (let i = period; i < data.length; i++) {
      const emaValue = (data[i].close * k) + (result[result.length - 1] * (1 - k));
      result.push(emaValue);
    }
    
    return result;
  }

  // Relative Strength Index
  rsi(data, period = 14) {
    if (data.length <= period) return [];
    
    const changes = data.map((d, i) => i === 0 ? 0 : d.close - data[i - 1].close);
    const gains = changes.map(change => Math.max(0, change));
    const losses = changes.map(change => Math.max(0, -change));
    
    const avgGains = [];
    const avgLosses = [];
    
    // Calculate initial averages
    let sumGains = 0;
    let sumLosses = 0;
    for (let i = 1; i <= period; i++) {
      sumGains += gains[i];
      sumLosses += losses[i];
    }
    avgGains[period] = sumGains / period;
    avgLosses[period] = sumLosses / period;
    
    // Calculate subsequent averages using Wilder's smoothing
    for (let i = period + 1; i < data.length; i++) {
      avgGains[i] = (avgGains[i - 1] * (period - 1) + gains[i]) / period;
      avgLosses[i] = (avgLosses[i - 1] * (period - 1) + losses[i]) / period;
    }
    
    // Calculate RSI
    const rsiValues = [];
    for (let i = period; i < data.length; i++) {
      if (avgLosses[i] === 0) {
        rsiValues.push(100);
      } else {
        const rs = avgGains[i] / avgLosses[i];
        rsiValues.push(100 - (100 / (1 + rs)));
      }
    }
    
    return rsiValues;
  }

  // MACD (Moving Average Convergence Divergence)
  macd(data, fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) {
    if (data.length < slowPeriod + signalPeriod) return { macd: [], signal: [], histogram: [] };
    
    const fastEma = this.ema(data, fastPeriod);
    const slowEma = this.ema(data, slowPeriod);
    
    // Align EMAs to same length
    const alignedFastEma = fastEma.slice(slowPeriod - fastPeriod);
    const alignedSlowEma = slowEma;
    
    const macdLine = alignedFastEma.map((fast, i) => fast - alignedSlowEma[i]);
    
    // Signal line is EMA of MACD line
    const signalLineData = macdLine.map((value, i) => ({ close: value }));
    const signalLine = this.ema(signalLineData, signalPeriod);
    
    // Histogram
    const histogram = macdLine.slice(signalPeriod - 1).map((macd, i) => 
      macd - signalLine[i]
    );
    
    return {
      macd: macdLine.slice(signalPeriod - 1),
      signal: signalLine,
      histogram: histogram
    };
  }

  // Bollinger Bands
  bollingerBands(data, period = 20, stdDev = 2) {
    if (data.length < period) return { middle: [], upper: [], lower: [] };
    
    const smaValues = this.sma(data, period);
    const upper = [];
    const lower = [];
    
    for (let i = period - 1; i < data.length; i++) {
      const slice = data.slice(i - period + 1, i + 1);
      const mean = smaValues[i - period + 1];
      const variance = slice.reduce((sum, val) => sum + Math.pow(val.close - mean, 2), 0) / period;
      const std = Math.sqrt(variance);
      
      upper.push(mean + (stdDev * std));
      lower.push(mean - (stdDev * std));
    }
    
    return {
      middle: smaValues,
      upper: upper,
      lower: lower
    };
  }

  // Average True Range
  atr(data, period = 14) {
    if (data.length <= period) return [];
    
    const trValues = [];
    for (let i = 1; i < data.length; i++) {
      const high = data[i].high;
      const low = data[i].low;
      const prevClose = data[i - 1].close;
      
      const tr1 = high - low;
      const tr2 = Math.abs(high - prevClose);
      const tr3 = Math.abs(low - prevClose);
      
      trValues.push(Math.max(tr1, tr2, tr3));
    }
    
    // Calculate SMA of first 'period' TR values
    let sum = 0;
    for (let i = 0; i < period - 1; i++) {
      sum += trValues[i];
    }
    const atrValues = [sum / (period - 1)];
    
    // Use Wilder's smoothing for subsequent values
    for (let i = period - 1; i < trValues.length; i++) {
      const atr = (atrValues[atrValues.length - 1] * (period - 1) + trValues[i]) / period;
      atrValues.push(atr);
    }
    
    return atrValues;
  }

  // Calculate all configured indicators
  calculateAll(data) {
    const results = {};
    
    // Moving Averages
    this.config.indicators.sma.forEach(period => {
      results[`sma_${period}`] = this.sma(data, period);
    });
    
    this.config.indicators.ema.forEach(period => {
      results[`ema_${period}`] = this.ema(data, period);
    });
    
    // Oscillators
    const rsiConfig = this.config.indicators.rsi;
    results.rsi = this.rsi(data, rsiConfig.period);
    
    const macdConfig = this.config.indicators.macd;
    results.macd = this.macd(data, macdConfig.fast, macdConfig.slow, macdConfig.signal);
    
    // Volatility
    const bbConfig = this.config.indicators.bollingerBands;
    results.bollingerBands = this.bollingerBands(data, bbConfig.period, bbConfig.stdDev);
    
    const atrConfig = this.config.indicators.atr;
    results.atr = this.atr(data, atrConfig.period);
    
    return results;
  }
}

module.exports = Indicators;