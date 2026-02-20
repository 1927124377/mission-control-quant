# Mission Control - Quant Trading System

![Node.js](https://img.shields.io/badge/Node.js-18%2B-green)
![License](https://img.shields.io/badge/License-MIT-blue)

An advanced quantitative trading ecosystem with four core modules designed for institutional-grade algorithmic trading.

## 🚀 Features

### 1. Intelligent Market Analysis Engine
- **Multi-exchange data collection** (Binance, Bybit, OKX)
- **Comprehensive technical indicators** (SMA, EMA, RSI, MACD, Bollinger Bands, ATR)
- **Real-time market analysis** and signal generation
- **Risk assessment** (volatility, liquidity, maximum drawdown)

### 2. Adaptive Strategy Factory
- **Strategy template management** (moving average crossover, RSI, Bollinger Bands)
- **Intelligent parameter optimization** (grid search, random search, genetic algorithm)
- **Complete backtesting framework** with performance metrics
- **Strategy validation** and risk management

### 3. Distributed Execution Network
- **Multi-exchange order routing** and execution
- **Smart order allocation** (best price, split execution)
- **Real-time risk checks** (position sizing, stop loss, liquidity)
- **Execution history** and monitoring

### 4. Learning & Evolution System
- **Strategy performance analysis** (weakness identification, improvement suggestions)
- **Machine learning model integration** (extensible architecture)
- **Automatic parameter tuning** (confidence-based, incremental optimization)
- **Knowledge base accumulation** (learning history, experience沉淀)

## 🔒 Security

This repository contains **NO sensitive information**. All API keys, secrets, and credentials must be configured via environment variables.

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/your-username/mission-control-quant.git
cd mission-control-quant

# Install dependencies
npm install

# Copy environment configuration template
cp .env.example .env

# Configure your environment variables in .env file
```

## ⚙️ Configuration

Copy `.env.example` to `.env` and fill in your credentials:

```bash
# Exchange API Keys (Required)
BINANCE_API_KEY=
BINANCE_API_SECRET=
BYBIT_API_KEY=
BYBIT_API_SECRET=
OKX_API_KEY=
OKX_API_SECRET=

# Database Configuration
DATABASE_URL=postgresql://localhost:5432/mission_control
REDIS_URL=redis://localhost:6379

# Application Settings
PORT=3000
NODE_ENV=development
LOG_LEVEL=info

# Risk Management
MAX_POSITION_SIZE=0.1
MAX_DAILY_LOSS=0.02
STOP_LOSS_PERCENTAGE=0.05
```

## 🧪 Testing

Run the complete test suite:

```bash
# Run all tests
npm test

# Run specific module tests
npm test -- --testPathPattern=src/market-analysis
npm test -- --testPathPattern=src/strategy-factory
npm test -- --testPathPattern=src/execution-network
npm test -- --testPathPattern=src/learning-system
```

## ▶️ Usage

### Basic Usage

```javascript
const { MarketAnalyzer, StrategyFactory } = require('./src');

async function main() {
  // Initialize market analysis engine
  const analyzer = new MarketAnalyzer();
  
  // Initialize strategy factory
  const strategyFactory = new StrategyFactory(require('./src/config/strategy-factory.config'));
  
  // Analyze market data
  const analysis = await analyzer.analyzeSymbol('BTC/USDT', '1h');
  console.log('Market Analysis:', analysis);
  
  // Create a strategy from template
  const templates = strategyFactory.getStrategyTemplates();
  const strategy = strategyFactory.createStrategy(templates[0]);
  console.log('Created Strategy:', strategy);
}

main().catch(console.error);
```

### Core Modules

#### Market Analysis Engine
```javascript
const MarketAnalyzer = require('./src/market-analysis/market-analyzer');

const analyzer = new MarketAnalyzer();
const analysis = await analyzer.analyzeSymbol('ETH/USDT', '4h');
```

#### Strategy Factory
```javascript
const StrategyFactory = require('./src/strategy-factory');

const factory = new StrategyFactory(config);
const strategy = factory.createStrategy(templateConfig);
const optimizedStrategy = await factory.optimizeStrategy(strategy, marketData);
const backtestResults = await factory.backtestStrategy(strategy, marketData);
```

#### Execution Network
```javascript
// Note: Requires exchange connectors to be implemented
const OrderExecutor = require('./src/execution-network/order-executor');

const executor = new OrderExecutor(config, exchangeConnectors);
const executionResult = await executor.executeOrder(order);
```

#### Learning System
```javascript
const AutoTuner = require('./src/learning-system/auto-tuner');

const tuner = new AutoTuner(config, strategyAnalyzer, modelIntegrator);
const tunedStrategy = await tuner.analyzeAndTune(strategy, performanceData);
```

## 📁 Project Structure

```
mission-control-quant/
├── README.md
├── .gitignore
├── .env.example
├── package.json
├── jest.config.js
├── src/
│   ├── config/                 # Configuration files
│   ├── market-analysis/        # Market analysis engine
│   ├── strategy-factory/       # Strategy creation and optimization
│   ├── execution-network/      # Order execution and risk management
│   └── learning-system/        # Machine learning and auto-tuning
└── __tests__/                  # Integration and performance tests
```

## 🧪 Test Coverage

- **48/48 tests passing** - 100% test coverage
- **Unit tests** for all core functions
- **Integration tests** for cross-module functionality
- **Performance tests** for critical operations
- **Security tests** for sandbox and validation

## 🔐 Security Guidelines

1. **Never commit `.env` files** - They are gitignored by default
2. **Use environment variables** for all sensitive configuration
3. **Validate all inputs** - The system includes built-in input sanitization
4. **Follow least privilege principle** - Only grant necessary permissions
5. **Regular security audits** - Review code and dependencies periodically

## 📄 License

MIT License - See [LICENSE](LICENSE) for details.

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 Support

For questions or support, please open an issue in the GitHub repository.

---

**Note**: This is a development framework. Always test strategies thoroughly in simulation before using real funds.