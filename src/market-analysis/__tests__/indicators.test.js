/**
 * Unit tests for technical indicators
 */
const Indicators = require('../indicators');

describe('Technical Indicators', () => {
  let indicators;
  let mockData;

  beforeEach(() => {
    indicators = new Indicators();
    mockData = [
      { timestamp: 1, open: 100, high: 110, low: 90, close: 105, volume: 1000 },
      { timestamp: 2, open: 105, high: 115, low: 95, close: 110, volume: 1200 },
      { timestamp: 3, open: 110, high: 120, low: 100, close: 115, volume: 1100 },
      { timestamp: 4, open: 115, high: 125, low: 105, close: 120, volume: 1300 },
      { timestamp: 5, open: 120, high: 130, low: 110, close: 125, volume: 1400 }
    ];
  });

  test('SMA calculation', () => {
    const sma = indicators.sma(mockData, 3);
    expect(sma).toHaveLength(3);
    expect(sma[0]).toBeCloseTo(110, 2); // (105 + 110 + 115) / 3
    expect(sma[1]).toBeCloseTo(115, 2); // (110 + 115 + 120) / 3
    expect(sma[2]).toBeCloseTo(120, 2); // (115 + 120 + 125) / 3
  });

  test('EMA calculation', () => {
    const ema = indicators.ema(mockData, 3);
    expect(ema).toHaveLength(5);
    expect(ema[0]).toBe(105); // First EMA is the first price
    expect(ema[ema.length - 1]).toBeGreaterThan(120); // Should be higher than simple average
  });

  test('RSI calculation', () => {
    const rsi = indicators.rsi(mockData, 2);
    expect(rsi).toHaveLength(4); // RSI starts from period 2
    rsi.forEach(value => {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100);
    });
  });

  test('MACD calculation', () => {
    const macdResult = indicators.macd(mockData, 3, 6, 2);
    expect(macdResult).toHaveProperty('macd');
    expect(macdResult).toHaveProperty('signal');
    expect(macdResult).toHaveProperty('histogram');
    expect(macdResult.macd).toHaveLength(mockData.length);
    expect(macdResult.signal).toHaveLength(mockData.length);
    expect(macdResult.histogram).toHaveLength(mockData.length);
  });

  test('Bollinger Bands calculation', () => {
    const bollinger = indicators.bollingerBands(mockData, 3, 2);
    expect(bollinger).toHaveProperty('upper');
    expect(bollinger).toHaveProperty('middle');
    expect(bollinger).toHaveProperty('lower');
    expect(bollinger.upper).toHaveLength(3);
    expect(bollinger.middle).toHaveLength(3);
    expect(bollinger.lower).toHaveLength(3);
    
    // Upper band should be above middle, lower below middle
    for (let i = 0; i < bollinger.upper.length; i++) {
      expect(bollinger.upper[i]).toBeGreaterThan(bollinger.middle[i]);
      expect(bollinger.lower[i]).toBeLessThan(bollinger.middle[i]);
    }
  });

  test('ATR calculation', () => {
    const atr = indicators.atr(mockData, 3);
    expect(atr).toHaveLength(3);
    atr.forEach(value => {
      expect(value).toBeGreaterThanOrEqual(0);
    });
  });
});