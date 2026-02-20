/**
 * Strategy Manager Tests
 */
const StrategyManager = require('../strategy-manager');
const config = require('../../config/strategy-factory.config');

describe('StrategyManager', () => {
  let manager;

  beforeEach(() => {
    manager = new StrategyManager(config);
  });

  test('should create strategy from template', () => {
    const templates = manager.getTemplates();
    expect(templates.length).toBeGreaterThan(0);
    
    const firstTemplate = templates[0];
    const strategyConfig = {
      templateName: firstTemplate.name,
      parameters: {},
      riskSettings: {}
    };
    
    const strategy = manager.createStrategy(strategyConfig);
    
    expect(strategy).toBeDefined();
    expect(strategy.id).toBeDefined();
    expect(strategy.name).toBe(firstTemplate.name);
    expect(strategy.parameters).toBeDefined();
  });

  test('should validate valid strategy', () => {
    const templates = manager.getTemplates();
    const firstTemplate = templates[0];
    const strategyConfig = {
      templateName: firstTemplate.name,
      parameters: {},
      riskSettings: {}
    };
    const strategy = manager.createStrategy(strategyConfig);
    
    const validation = manager.validateStrategy(strategy);
    
    expect(validation.isValid).toBe(true);
    expect(validation.errors).toHaveLength(0);
  });

  test('should detect invalid strategy', () => {
    const invalidStrategy = {
      id: 'test',
      name: 'Invalid Strategy',
      type: 'unknown_type',
      parameters: {}
    };
    
    const validation = manager.validateStrategy(invalidStrategy);
    
    expect(validation.isValid).toBe(false);
    expect(validation.errors.length).toBeGreaterThan(0);
  });

  test('should get all templates', () => {
    const templates = manager.getTemplates();
    
    expect(templates).toBeInstanceOf(Array);
    expect(templates.length).toBeGreaterThan(0);
    
    templates.forEach(template => {
      expect(template.name).toBeDefined();
      expect(template.description).toBeDefined();
    });
  });
});