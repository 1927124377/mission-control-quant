/**
 * Technical Indicators Tests
 */
const Indicators = require('../indicators');

describe('Technical Indicators', () => {
  let indicators;
  const mockData = [
    { timestamp: 1640995200000, open: 100, high: 110, low: 90, close: 105, volume: 1000 },
    { timestamp: 1640998800000, open: 105, high: 115, low: 95, close: 110, volume: 1200 },
    { timestamp: 1641002400000, open: 110, high: 120, low: 100, close: 115, volume: 1500 },
    { timestamp: 1641006000000, open: 115, high: 125, low: 105, close: 120, volume: 1300 },
    { timestamp: 1641009600000, open: 120, high: 130, low: 110, close: 125, volume: 1100 }
  ];

  beforeEach(() => {
    indicators = new Indicators();
  });

  test('SMA calculation', () => {
    const sma = indicators.sma(mockData, 3);
    expect(sma).toHaveLength(3); // 5 data points - 3 period + 1 = 3 results
    expect(sma[0]).toBeCloseTo(110, 2); // (105 + 110 + 115) / 3
    expect(sma[1]).toBeCloseTo(115, 2); // (110 + 115 + 120) / 3
    expect(sma[2]).toBeCloseTo(120, 2); // (115 + 120 + 125) / 3
  });

  test('EMA calculation', () => {
    const ema = indicators.ema(mockData, 3);
    expect(ema).toHaveLength(3); // Same as SMA length for consistency
    expect(ema[0]).toBeCloseTo(110, 2); // First EMA is same as first SMA
    expect(ema[ema.length - 1]).toBeCloseTo(120, 1); // Should be close to the last price
  });

  test('RSI calculation', () => {
    const rsi = indicators.rsi(mockData, 2);
    expect(rsi).toHaveLength(3); // RSI starts from period 2, so 5 - 2 = 3 results
    rsi.forEach(value => {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100);
    });
  });

  test('MACD calculation', () => {
    const macdResult = indicators.macd(mockData, 2, 3, 2);
    expect(macdResult).toBeDefined();
    expect(macdResult).toHaveProperty('macd');
    expect(macdResult).toHaveProperty('signal');
    expect(macdResult).toHaveProperty('histogram');
    
    // With 5 data points and periods (2,3,2), we should get at least 1 result
    expect(macdResult.macd.length).toBeGreaterThanOrEqual(1);
    expect(macdResult.signal.length).toBeGreaterThanOrEqual(1);
    expect(macdResult.histogram.length).toBeGreaterThanOrEqual(1);
  });

  test('Bollinger Bands calculation', () => {
    const bbResult = indicators.bollingerBands(mockData, 3, 2);
    expect(bbResult).toBeDefined();
    expect(bbResult).toHaveProperty('middle');
    expect(bbResult).toHaveProperty('upper');
    expect(bbResult).toHaveProperty('lower');
    
    expect(bbResult.middle).toHaveLength(3); // Same as SMA length
    expect(bbResult.upper).toHaveLength(3);
    expect(bbResult.lower).toHaveLength(3);
    
    // Upper band should be above middle, lower below
    for (let i = 0; i < bbResult.middle.length; i++) {
      expect(bbResult.upper[i]).toBeGreaterThan(bbResult.middle[i]);
      expect(bbResult.lower[i]).toBeLessThan(bbResult.middle[i]);
    }
  });

  test('ATR calculation', () => {
    const atr = indicators.atr(mockData, 2);
    expect(atr).toHaveLength(4); // ATR calculated from index 1 onwards, so 5 - 1 = 4 results
    atr.forEach(value => {
      expect(value).toBeGreaterThan(0);
    });
  });
});