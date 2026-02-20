/**
 * Strategy Optimizer
 * Handles parameter optimization for trading strategies using various algorithms
 */
const _ = require('lodash');

class StrategyOptimizer {
  constructor(config) {
    this.config = config;
    this.optimizationAlgorithms = {
      gridSearch: this.gridSearch.bind(this),
      randomSearch: this.randomSearch.bind(this),
      geneticAlgorithm: this.geneticAlgorithm.bind(this)
    };
  }

  /**
   * Optimize strategy parameters using specified algorithm
   * @param {Object} strategy - Strategy to optimize
   * @param {Array} marketData - Historical market data
   * @param {string} algorithm - Optimization algorithm to use
   * @returns {Object} Optimized strategy
   */
  async optimize(strategy, marketData, algorithm = 'gridSearch') {
    if (!this.optimizationAlgorithms[algorithm]) {
      throw new Error(`Unsupported optimization algorithm: ${algorithm}`);
    }

    const optimizationConfig = this.config.optimization[algorithm];
    const optimizedParams = await this.optimizationAlgorithms[algorithm](
      strategy,
      marketData,
      optimizationConfig
    );

    return {
      ...strategy,
      parameters: {
        ...strategy.parameters,
        ...optimizedParams
      },
      metadata: {
        ...strategy.metadata,
        optimization: {
          algorithm,
          timestamp: Date.now(),
          iterations: optimizationConfig.maxIterations || 100
        }
      }
    };
  }

  /**
   * Grid search optimization
   */
  async gridSearch(strategy, marketData, config) {
    const paramRanges = this.getParamRanges(strategy);
    let bestParams = { ...strategy.parameters };
    let bestScore = -Infinity;

    // Generate all parameter combinations
    const combinations = this.generateCombinations(paramRanges, config.maxCombinations || 1000);

    for (const params of combinations) {
      const testStrategy = { ...strategy, parameters: params };
      const result = await this.evaluateStrategy(testStrategy, marketData);
      
      if (result.score > bestScore) {
        bestScore = result.score;
        bestParams = params;
      }
    }

    return bestParams;
  }

  /**
   * Random search optimization
   */
  async randomSearch(strategy, marketData, config) {
    const paramRanges = this.getParamRanges(strategy);
    let bestParams = { ...strategy.parameters };
    let bestScore = -Infinity;

    for (let i = 0; i < (config.iterations || 100); i++) {
      const randomParams = this.generateRandomParams(paramRanges);
      const testStrategy = { ...strategy, parameters: randomParams };
      const result = await this.evaluateStrategy(testStrategy, marketData);
      
      if (result.score > bestScore) {
        bestScore = result.score;
        bestParams = randomParams;
      }
    }

    return bestParams;
  }

  /**
   * Genetic algorithm optimization
   */
  async geneticAlgorithm(strategy, marketData, config) {
    const paramRanges = this.getParamRanges(strategy);
    const populationSize = config.populationSize || 50;
    const generations = config.generations || 20;
    const mutationRate = config.mutationRate || 0.1;

    // Initialize population
    let population = [];
    for (let i = 0; i < populationSize; i++) {
      population.push(this.generateRandomParams(paramRanges));
    }

    for (let generation = 0; generation < generations; generation++) {
      // Evaluate fitness
      const fitnessScores = await Promise.all(
        population.map(async (params) => {
          const testStrategy = { ...strategy, parameters: params };
          const result = await this.evaluateStrategy(testStrategy, marketData);
          return { params, fitness: result.score };
        })
      );

      // Sort by fitness (descending)
      fitnessScores.sort((a, b) => b.fitness - a.fitness);

      // Keep best individuals (elitism)
      const newPopulation = fitnessScores.slice(0, Math.floor(populationSize * 0.2)).map(f => f.params);

      // Generate new offspring
      while (newPopulation.length < populationSize) {
        const parent1 = this.tournamentSelection(fitnessScores);
        const parent2 = this.tournamentSelection(fitnessScores);
        const child = this.crossover(parent1, parent2);
        const mutatedChild = this.mutate(child, paramRanges, mutationRate);
        newPopulation.push(mutatedChild);
      }

      population = newPopulation;
    }

    // Return best solution
    const finalScores = await Promise.all(
      population.map(async (params) => {
        const testStrategy = { ...strategy, parameters: params };
        const result = await this.evaluateStrategy(testStrategy, marketData);
        return { params, fitness: result.score };
      })
    );

    finalScores.sort((a, b) => b.fitness - a.fitness);
    return finalScores[0].params;
  }

  /**
   * Get parameter ranges for optimization
   */
  getParamRanges(strategy) {
    const ranges = {};
    
    // Define default ranges for common parameters
    const defaultRanges = {
      // Moving average periods
      smaPeriod: { min: 5, max: 200, step: 1, type: 'integer' },
      emaPeriod: { min: 5, max: 200, step: 1, type: 'integer' },
      
      // RSI parameters
      rsiPeriod: { min: 2, max: 30, step: 1, type: 'integer' },
      rsiOverbought: { min: 60, max: 90, step: 1, type: 'integer' },
      rsiOversold: { min: 10, max: 40, step: 1, type: 'integer' },
      
      // MACD parameters
      macdFast: { min: 5, max: 20, step: 1, type: 'integer' },
      macdSlow: { min: 20, max: 50, step: 1, type: 'integer' },
      macdSignal: { min: 5, max: 20, step: 1, type: 'integer' },
      
      // Bollinger bands
      bbPeriod: { min: 10, max: 50, step: 1, type: 'integer' },
      bbStdDev: { min: 1, max: 4, step: 0.1, type: 'float' },
      
      // Risk management
      stopLoss: { min: 0.01, max: 0.1, step: 0.01, type: 'float' },
      takeProfit: { min: 0.02, max: 0.2, step: 0.01, type: 'float' },
      positionSize: { min: 0.01, max: 1, step: 0.01, type: 'float' }
    };

    // Merge with strategy-specific ranges if available
    Object.keys(strategy.parameters).forEach(param => {
      if (defaultRanges[param]) {
        ranges[param] = defaultRanges[param];
      } else {
        // For unknown parameters, use conservative defaults
        ranges[param] = { min: 0, max: 100, step: 1, type: 'float' };
      }
    });

    return ranges;
  }

  /**
   * Generate all combinations within limits
   */
  generateCombinations(ranges, maxCombinations) {
    const keys = Object.keys(ranges);
    const combinations = [];
    
    // Simple implementation - in practice, you'd want to be more sophisticated
    // to handle large parameter spaces
    const totalCombinations = keys.reduce((total, key) => {
      const range = ranges[key];
      const count = Math.floor((range.max - range.min) / range.step) + 1;
      return total * count;
    }, 1);

    if (totalCombinations <= maxCombinations) {
      // Generate all combinations
      this._generateAllCombinations(ranges, keys, 0, {}, combinations);
    } else {
      // Sample randomly
      for (let i = 0; i < maxCombinations; i++) {
        combinations.push(this.generateRandomParams(ranges));
      }
    }

    return combinations;
  }

  _generateAllCombinations(ranges, keys, index, current, results) {
    if (index === keys.length) {
      results.push({ ...current });
      return;
    }

    const key = keys[index];
    const range = ranges[key];
    const values = [];
    
    for (let val = range.min; val <= range.max; val += range.step) {
      values.push(range.type === 'integer' ? Math.round(val) : val);
    }

    for (const value of values) {
      current[key] = value;
      this._generateAllCombinations(ranges, keys, index + 1, current, results);
    }
  }

  /**
   * Generate random parameters within ranges
   */
  generateRandomParams(ranges) {
    const params = {};
    Object.keys(ranges).forEach(key => {
      const range = ranges[key];
      const randomValue = range.min + Math.random() * (range.max - range.min);
      params[key] = range.type === 'integer' ? Math.round(randomValue) : parseFloat(randomValue.toFixed(2));
    });
    return params;
  }

  /**
   * Tournament selection for genetic algorithm
   */
  tournamentSelection(fitnessScores) {
    const tournamentSize = Math.min(3, fitnessScores.length);
    const tournament = _.sampleSize(fitnessScores, tournamentSize);
    return _.maxBy(tournament, 'fitness').params;
  }

  /**
   * Crossover operation for genetic algorithm
   */
  crossover(parent1, parent2) {
    const child = {};
    Object.keys(parent1).forEach(key => {
      child[key] = Math.random() < 0.5 ? parent1[key] : parent2[key];
    });
    return child;
  }

  /**
   * Mutation operation for genetic algorithm
   */
  mutate(params, ranges, mutationRate) {
    const mutated = { ...params };
    Object.keys(params).forEach(key => {
      if (Math.random() < mutationRate) {
        const range = ranges[key];
        const currentValue = params[key];
        const mutationAmount = (range.max - range.min) * 0.1; // 10% of range
        let newValue = currentValue + (Math.random() - 0.5) * 2 * mutationAmount;
        newValue = Math.max(range.min, Math.min(range.max, newValue));
        mutated[key] = range.type === 'integer' ? Math.round(newValue) : parseFloat(newValue.toFixed(2));
      }
    });
    return mutated;
  }

  /**
   * Evaluate strategy performance
   */
  async evaluateStrategy(strategy, marketData) {
    // This would integrate with the backtester
    // For now, return a mock score based on simple metrics
    const mockScore = Math.random() * 100;
    return {
      score: mockScore,
      sharpeRatio: mockScore / 10,
      maxDrawdown: (100 - mockScore) / 100,
      totalReturn: mockScore / 10
    };
  }
}

module.exports = StrategyOptimizer;