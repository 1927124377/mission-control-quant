/**
 * Market Analyzer
 * Analyzes market data and generates insights, signals, and risk assessments
 */
const DataCollector = require('./data-collector');
const Indicators = require('./indicators');
const config = require('../config/market-analysis.config');

class MarketAnalyzer {
  constructor() {
    this.dataCollector = new DataCollector(config);
    this.indicators = new Indicators();
    this.analysisCache = new Map();
    this.initialize();
  }

  initialize() {
    // Set up event listeners
    this.dataCollector.on('candle', (data) => {
      this.processRealTimeCandle(data);
    });

    this.dataCollector.on('error', (error) => {
      console.error('Data collector error:', error);
    });
  }

  async analyzeSymbol(symbol, timeframe = '1h') {
    const cacheKey = `${symbol}-${timeframe}`;
    
    // Check cache first
    if (this.analysisCache.has(cacheKey)) {
      const cached = this.analysisCache.get(cacheKey);
      if (Date.now() - cached.timestamp < config.marketData.cacheTtlMs) {
        return cached.analysis;
      }
    }

    try {
      // Get historical data
      const historicalData = await this.getMultiExchangeData(symbol, timeframe);
      
      if (!historicalData || historicalData.length === 0) {
        throw new Error(`No data available for ${symbol} on ${timeframe}`);
      }

      // Calculate indicators
      const analysis = this.calculateComprehensiveAnalysis(historicalData, symbol, timeframe);
      
      // Cache the result
      this.analysisCache.set(cacheKey, {
        analysis,
        timestamp: Date.now()
      });

      return analysis;
    } catch (error) {
      console.error(`Error analyzing ${symbol}:`, error.message);
      throw error;
    }
  }

  async getMultiExchangeData(symbol, timeframe) {
    const promises = [];
    
    // Try to get data from all enabled exchanges
    if (config.exchanges.binance.enabled) {
      promises.push(
        this.dataCollector.getHistoricalData('binance', symbol, timeframe)
          .catch(() => null)
      );
    }
    
    if (config.exchanges.bybit.enabled) {
      promises.push(
        this.dataCollector.getHistoricalData('bybit', symbol, timeframe)
          .catch(() => null)
      );
    }
    
    if (config.exchanges.okx.enabled) {
      promises.push(
        this.dataCollector.getHistoricalData('okx', symbol, timeframe)
          .catch(() => null)
      );
    }

    const results = await Promise.all(promises);
    const validData = results.filter(data => data && data.length > 0);
    
    if (validData.length === 0) {
      throw new Error(`No valid data from any exchange for ${symbol}`);
    }

    // Return the data with the most recent timestamp
    return validData.reduce((best, current) => {
      const bestLatest = best[best.length - 1].timestamp;
      const currentLatest = current[current.length - 1].timestamp;
      return currentLatest > bestLatest ? current : best;
    });
  }

  calculateComprehensiveAnalysis(data, symbol, timeframe) {
    const latestCandle = data[data.length - 1];
    const previousCandle = data[data.length - 2];
    
    // Calculate all indicators
    const sma20 = this.indicators.sma(data, 20);
    const sma50 = this.indicators.sma(data, 50);
    const sma200 = this.indicators.sma(data, 200);
    const ema12 = this.indicators.ema(data, 12);
    const ema26 = this.indicators.ema(data, 26);
    const rsi = this.indicators.rsi(data, config.indicators.rsi.period);
    const macd = this.indicators.macd(data, config.indicators.macd.fast, config.indicators.macd.slow, config.indicators.macd.signal);
    const bollinger = this.indicators.bollingerBands(data, config.indicators.bollingerBands.period, config.indicators.bollingerBands.stdDev);
    const atr = this.indicators.atr(data, config.indicators.atr.period);

    // Generate signals
    const signals = this.generateSignals({
      price: latestCandle.close,
      sma20: sma20[sma20.length - 1],
      sma50: sma50[sma50.length - 1],
      sma200: sma200[sma200.length - 1],
      ema12: ema12[ema12.length - 1],
      ema26: ema26[ema26.length - 1],
      rsi: rsi[rsi.length - 1],
      macd: macd.macd[macd.macd.length - 1],
      signal: macd.signal[macd.signal.length - 1],
      upperBand: bollinger.upper[bollinger.upper.length - 1],
      lowerBand: bollinger.lower[bollinger.lower.length - 1],
      middleBand: bollinger.middle[bollinger.middle.length - 1]
    });

    // Calculate risk metrics
    const riskMetrics = this.calculateRiskMetrics(data, atr[atr.length - 1]);

    return {
      symbol,
      timeframe,
      timestamp: latestCandle.timestamp,
      price: latestCandle.close,
      change: ((latestCandle.close - previousCandle.close) / previousCandle.close) * 100,
      volume: latestCandle.volume,
      indicators: {
        sma: { sma20: sma20[sma20.length - 1], sma50: sma50[sma50.length - 1], sma200: sma200[sma200.length - 1] },
        ema: { ema12: ema12[ema12.length - 1], ema26: ema26[ema26.length - 1] },
        rsi: rsi[rsi.length - 1],
        macd: { macd: macd.macd[macd.macd.length - 1], signal: macd.signal[macd.signal.length - 1], histogram: macd.histogram[macd.histogram.length - 1] },
        bollinger: { upper: bollinger.upper[bollinger.upper.length - 1], middle: bollinger.middle[bollinger.middle.length - 1], lower: bollinger.lower[bollinger.lower.length - 1] },
        atr: atr[atr.length - 1]
      },
      signals,
      risk: riskMetrics,
      metadata: {
        dataPoints: data.length,
        lastUpdated: Date.now(),
        source: 'multi-exchange'
      }
    };
  }

  generateSignals(indicators) {
    const signals = {
      trend: 'neutral',
      momentum: 'neutral',
      volatility: 'normal',
      overboughtOversold: 'neutral',
      buySignal: false,
      sellSignal: false,
      strength: 0
    };

    // Trend analysis
    if (indicators.ema12 > indicators.ema26 && indicators.sma20 > indicators.sma50) {
      signals.trend = 'bullish';
      signals.strength += 2;
    } else if (indicators.ema12 < indicators.ema26 && indicators.sma20 < indicators.sma50) {
      signals.trend = 'bearish';
      signals.strength -= 2;
    }

    // Momentum analysis
    if (indicators.rsi > 70) {
      signals.momentum = 'overbought';
      signals.overboughtOversold = 'overbought';
    } else if (indicators.rsi < 30) {
      signals.momentum = 'oversold';
      signals.overboughtOversold = 'oversold';
    }

    // MACD signals
    const macdCross = indicators.macd > indicators.signal;
    if (macdCross && signals.trend === 'bullish') {
      signals.buySignal = true;
      signals.strength += 1;
    } else if (!macdCross && signals.trend === 'bearish') {
      signals.sellSignal = true;
      signals.strength -= 1;
    }

    // Bollinger band signals
    if (indicators.price < indicators.lowerBand) {
      signals.buySignal = true;
      signals.strength += 1;
    } else if (indicators.price > indicators.upperBand) {
      signals.sellSignal = true;
      signals.strength -= 1;
    }

    // Normalize strength to -5 to +5 range
    signals.strength = Math.max(-5, Math.min(5, signals.strength));

    return signals;
  }

  calculateRiskMetrics(data, atr) {
    const prices = data.map(candle => candle.close);
    const returns = [];
    
    for (let i = 1; i < prices.length; i++) {
      returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
    }

    // Calculate volatility
    const meanReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - meanReturn, 2), 0) / returns.length;
    const volatility = Math.sqrt(variance);

    // Calculate liquidity
    const avgVolume = data.slice(-20).reduce((sum, candle) => sum + candle.volume, 0) / 20;

    // Risk assessment
    let riskLevel = 'low';
    if (volatility > config.risk.volatilityThreshold || avgVolume < config.risk.volumeThreshold) {
      riskLevel = 'high';
    } else if (volatility > config.risk.volatilityThreshold * 0.7 || avgVolume < config.risk.volumeThreshold * 1.5) {
      riskLevel = 'medium';
    }

    return {
      volatility,
      averageTrueRange: atr,
      liquidity: avgVolume,
      riskLevel,
      correlationRisk: this.calculateCorrelationRisk(data),
      maxDrawdown: this.calculateMaxDrawdown(data)
    };
  }

  calculateCorrelationRisk(data) {
    // Placeholder for correlation analysis with other assets
    // In a full implementation, this would compare with a basket of correlated assets
    return 0.0;
  }

  calculateMaxDrawdown(data) {
    let peak = data[0].high;
    let maxDrawdown = 0;
    
    for (let i = 1; i < data.length; i++) {
      if (data[i].high > peak) {
        peak = data[i].high;
      } else {
        const drawdown = (peak - data[i].low) / peak;
        maxDrawdown = Math.max(maxDrawdown, drawdown);
      }
    }
    
    return maxDrawdown;
  }

  processRealTimeCandle(candle) {
    // Process real-time candle data
    // This would update cached analysis and emit events
    console.log('Processing real-time candle:', candle);
  }

  async shutdown() {
    await this.dataCollector.shutdown();
    console.log('Market analyzer shutdown complete');
  }
}

module.exports = MarketAnalyzer;