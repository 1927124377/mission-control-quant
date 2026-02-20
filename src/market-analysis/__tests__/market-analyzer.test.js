/**
 * Market Analyzer Tests
 */
const MarketAnalyzer = require('../market-analyzer');

describe('MarketAnalyzer', () => {
  let analyzer;

  beforeEach(() => {
    analyzer = new MarketAnalyzer();
  });

  afterEach(async () => {
    await analyzer.shutdown();
  });

  describe('analyzeSymbol', () => {
    test('should throw error for invalid symbol', async () => {
      await expect(analyzer.analyzeSymbol('INVALID/PAIR')).rejects.toThrow();
    });

    test('should return analysis object with expected structure', async () => {
      // Mock the data collector to avoid real API calls
      const mockData = [
        { timestamp: 1640995200000, open: 50000, high: 51000, low: 49000, close: 50500, volume: 1000 },
        { timestamp: 1640998800000, open: 50500, high: 52000, low: 50000, close: 51500, volume: 1200 },
        { timestamp: 1641002400000, open: 51500, high: 53000, low: 51000, close: 52500, volume: 1500 }
      ];

      // Add more test data to satisfy indicator calculations
      for (let i = 4; i <= 200; i++) {
        const lastCandle = mockData[mockData.length - 1];
        const newClose = lastCandle.close + (Math.random() - 0.5) * 1000;
        mockData.push({
          timestamp: lastCandle.timestamp + 3600000,
          open: lastCandle.close,
          high: newClose + Math.random() * 500,
          low: newClose - Math.random() * 500,
          close: newClose,
          volume: 1000 + Math.random() * 500
        });
      }

      // Mock the getMultiExchangeData method
      analyzer.getMultiExchangeData = jest.fn().mockResolvedValue(mockData);

      const result = await analyzer.analyzeSymbol('BTC/USDT', '1h');

      expect(result).toBeDefined();
      expect(result.symbol).toBe('BTC/USDT');
      expect(result.timeframe).toBe('1h');
      expect(result.price).toBeDefined();
      expect(result.indicators).toBeDefined();
      expect(result.signals).toBeDefined();
      expect(result.risk).toBeDefined();
    });

    test('should cache results', async () => {
      const mockData = Array.from({ length: 200 }, (_, i) => ({
        timestamp: 1640995200000 + i * 3600000,
        open: 50000 + i * 100,
        high: 51000 + i * 100,
        low: 49000 + i * 100,
        close: 50500 + i * 100,
        volume: 1000
      }));

      analyzer.getMultiExchangeData = jest.fn().mockResolvedValue(mockData);

      const result1 = await analyzer.analyzeSymbol('BTC/USDT', '1h');
      const result2 = await analyzer.analyzeSymbol('BTC/USDT', '1h');

      // Should call getMultiExchangeData only once due to caching
      expect(analyzer.getMultiExchangeData).toHaveBeenCalledTimes(1);
      expect(result1).toEqual(result2);
    });
  });

  describe('calculateComprehensiveAnalysis', () => {
    test('should calculate all indicators correctly', () => {
      const mockData = Array.from({ length: 200 }, (_, i) => ({
        timestamp: 1640995200000 + i * 3600000,
        open: 50000 + i * 100,
        high: 51000 + i * 100,
        low: 49000 + i * 100,
        close: 50500 + i * 100,
        volume: 1000
      }));

      const result = analyzer.calculateComprehensiveAnalysis(mockData, 'BTC/USDT', '1h');

      expect(result.indicators.sma).toBeDefined();
      expect(result.indicators.ema).toBeDefined();
      expect(result.indicators.rsi).toBeDefined();
      expect(result.indicators.macd).toBeDefined();
      expect(result.indicators.bollinger).toBeDefined();
      expect(result.indicators.atr).toBeDefined();
    });
  });

  describe('generateSignals', () => {
    test('should generate buy signal when conditions are met', () => {
      const bullishIndicators = {
        price: 50000,
        sma20: 49000,
        sma50: 48000,
        sma200: 47000,
        ema12: 49500,
        ema26: 48500,
        rsi: 60,
        macd: 100,
        signal: 50,
        upperBand: 52000,
        lowerBand: 48000,
        middleBand: 50000
      };

      const signals = analyzer.generateSignals(bullishIndicators);
      
      expect(signals.trend).toBe('bullish');
      expect(signals.buySignal).toBe(true);
      expect(signals.strength).toBeGreaterThan(0);
    });

    test('should generate sell signal when conditions are met', () => {
      const bearishIndicators = {
        price: 50000,
        sma20: 51000,
        sma50: 52000,
        sma200: 53000,
        ema12: 49500,
        ema26: 50500,
        rsi: 25,
        macd: 50,
        signal: 100,
        upperBand: 52000,
        lowerBand: 48000,
        middleBand: 50000
      };

      const signals = analyzer.generateSignals(bearishIndicators);
      
      expect(signals.trend).toBe('bearish');
      expect(signals.sellSignal).toBe(true);
      expect(signals.strength).toBeLessThan(0);
    });
  });
});