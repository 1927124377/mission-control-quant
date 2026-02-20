# Mission Control 量化交易系统 - 使用文档

## 📋 目录
1. [快速开始](#快速开始)
2. [市场分析引擎](#市场分析引擎)
3. [策略工厂](#策略工厂)
4. [执行网络](#执行网络)
5. [学习与进化](#学习与进化)
6. [API 参考](#api-参考)
7. [常见问题](#常见问题)

## 快速开始

### 安装依赖
```bash
npm install
```

### 配置环境变量
复制 `.env.example` 到 `.env` 并填入您的 API keys：
```bash
cp .env.example .env
# 编辑 .env 文件
```

### 运行系统
```bash
# 开发模式
npm start

# 运行测试
npm test

# 生产模式
NODE_ENV=production npm start
```

## 市场分析引擎

### 基本用法
```javascript
const MarketAnalyzer = require('./src/market-analysis');

// 创建分析器实例
const analyzer = new MarketAnalyzer();

// 分析特定交易对和时间框架
const analysis = await analyzer.analyzeSymbol('BTC/USDT', '1h');

console.log('价格:', analysis.price);
console.log('信号:', analysis.signals);
console.log('风险评估:', analysis.risk);
```

### 支持的交易所
- **Binance** - 现货和合约市场
- **Bybit** - 现货和永续合约
- **OKX** - 现货、合约和期权

### 技术指标
- **趋势指标**: SMA, EMA, MACD
- **动量指标**: RSI, Stochastic
- **波动率指标**: Bollinger Bands, ATR
- **自定义指标**: 可扩展的指标框架

### 风险评估
- **波动性风险**: 基于历史波动率
- **流动性风险**: 基于成交量和订单簿深度
- **相关性风险**: 多资产组合相关性分析
- **最大回撤**: 历史最大回撤估算

## 策略工厂

### 创建策略
```javascript
const StrategyFactory = require('./src/strategy-factory');

// 创建策略工厂实例
const strategyFactory = new StrategyFactory(config);

// 获取可用的策略模板
const templates = strategyFactory.getStrategyTemplates();
console.log('可用模板:', templates.map(t => t.name));

// 从模板创建策略
const strategy = strategyFactory.createStrategy({
  templateName: 'moving-average-crossover',
  parameters: {
    fastPeriod: 10,
    slowPeriod: 30,
    stopLoss: 0.03,
    takeProfit: 0.08
  },
  riskSettings: {
    maxPositionSize: 0.1,
    maxDailyLoss: 0.02
  }
});
```

### 策略模板
#### 1. 移动平均线交叉 (moving-average-crossover)
- **描述**: 当快线穿越慢线时产生信号
- **参数**: 
  - `fastPeriod`: 快速移动平均线周期 (默认: 12)
  - `slowPeriod`: 慢速移动平均线周期 (默认: 26)
  - `stopLoss`: 止损百分比 (默认: 0.05)
  - `takeProfit`: 止盈百分比 (默认: 0.1)

#### 2. RSI 策略 (rsi-strategy)
- **描述**: 基于 RSI 超买超卖的均值回归策略
- **参数**:
  - `rsiPeriod`: RSI 计算周期 (默认: 14)
  - `overboughtLevel`: 超买水平 (默认: 70)
  - `oversoldLevel`: 超卖水平 (默认: 30)
  - `stopLoss`: 止损百分比 (默认: 0.03)
  - `takeProfit`: 止盈百分比 (默认: 0.08)

#### 3. 布林带策略 (bollinger-bands)
- **描述**: 基于布林带突破的动量策略
- **参数**:
  - `bbPeriod`: 布林带计算周期 (默认: 20)
  - `bbStdDev`: 标准差倍数 (默认: 2)
  - `stopLoss`: 止损百分比 (默认: 0.04)
  - `takeProfit`: 止盈百分比 (默认: 0.12)

### 策略优化
```javascript
// 优化现有策略
const optimizedStrategy = await strategyFactory.optimizeStrategy(
  strategy, 
  historicalMarketData
);

// 回测策略
const backtestResults = await strategyFactory.backtestStrategy(
  strategy, 
  historicalMarketData
);

console.log('总收益:', backtestResults.totalReturn);
console.log('夏普比率:', backtestResults.sharpeRatio);
console.log('最大回撤:', backtestResults.maxDrawdown);
```

### 优化算法
- **网格搜索**: 全面搜索参数空间
- **随机搜索**: 随机采样参数空间
- **遗传算法**: 基于进化算法的智能优化

## 执行网络

### 下单执行
```javascript
const orderExecutor = new OrderExecutor(config, exchangeConnectors);

// 创建订单
const order = {
  symbol: 'BTC/USDT',
  side: 'buy',
  type: 'market',
  quantity: 0.01,
  timeInForce: 'GTC'
};

// 执行订单
const executionResult = await orderExecutor.executeOrder(order);

console.log('执行结果:', executionResult);
```

### 订单类型
- **市价单 (market)**: 立即以当前市场价格执行
- **限价单 (limit)**: 指定价格执行
- **止损限价单 (stop_limit)**: 触发后转为限价单

### 风险管理
- **仓位控制**: 最大仓位限制
- **止损机制**: 自动止损保护
- **流动性检查**: 确保足够市场深度
- **波动性过滤**: 高波动时暂停交易

### 执行路由
- **最佳价格**: 路由到提供最佳价格的交易所
- **分拆执行**: 在多个交易所分拆大订单
- **主交易所**: 默认使用主交易所执行

## 学习与进化

### 策略调优
```javascript
const autoTuner = new AutoTuner(config, strategyAnalyzer, modelIntegrator);

// 基于性能数据自动调优
const tuningResult = await autoTuner.analyzeAndTune(
  strategy,
  performanceData
);

if (tuningResult.tuned) {
  console.log('调优后的策略:', tuningResult.tunedStrategy);
  console.log('置信度:', tuningResult.confidence);
}
```

### 性能分析
- **弱点识别**: 自动识别策略表现不佳的原因
- **改进建议**: 提供具体的参数调整建议
- **置信度评估**: 评估调优建议的可靠性

### 机器学习集成
- **策略性能预测**: 预测策略未来表现
- **市场状态识别**: 识别当前市场状态（牛市、熊市、震荡）
- **风险评估模型**: 动态风险评分

### 知识库
- **学习历史**: 记录所有调优历史
- **经验积累**: 积累成功的策略配置
- **模式识别**: 识别有效的市场模式

## API 参考

### 市场分析 API
```javascript
// GET /api/v1/market/:symbol/:timeframe
// 参数: symbol (string), timeframe (string)
// 返回: 市场分析结果
```

### 策略 API
```javascript
// GET /api/v1/strategies/templates
// 返回: 所有可用策略模板

// POST /api/v1/strategies
// 参数: { templateName, parameters, riskSettings }
// 返回: 创建的策略

// POST /api/v1/tune
// 参数: { strategy, performanceData }
// 返回: 调优结果
```

### 执行 API
```javascript
// POST /api/v1/orders
// 参数: { symbol, side, type, quantity, price, timeInForce }
// 返回: 执行结果

// GET /api/v1/orders/history?limit=100
// 返回: 订单历史记录
```

### 系统 API
```javascript
// GET /api/v1/health
// 返回: 系统健康状态
```

## 常见问题

### Q: 如何添加新的交易所支持？
A: 在 `src/config/market-analysis.config.js` 中添加交易所配置，然后在 `src/market-analysis/data-collector.js` 中实现相应的数据收集逻辑。

### Q: 如何创建自定义策略模板？
A: 在 `src/strategy-factory/templates/` 目录下创建新的策略模板文件，定义 `name`、`description`、`defaultParameters`、`parameterDefinitions` 和 `logic` 函数。

### Q: 系统支持哪些时间框架？
A: 默认支持: `1m`, `5m`, `15m`, `1h`, `4h`, `1d`。可以在配置文件中修改 `marketData.timeframes` 来添加或删除时间框架。

### Q: 如何调整风险参数？
A: 在 `.env` 文件中修改风险相关的环境变量，或者在创建策略时通过 `riskSettings` 参数进行自定义。

### Q: 系统的性能如何？
A: 经过性能测试，系统能够在 100ms 内完成市场分析，50ms 内完成策略创建，150ms 内完成订单执行（不包括网络延迟）。

### Q: 如何监控系统运行状态？
A: 系统提供了 `/api/v1/health` 健康检查端点，同时所有的操作都会记录详细的日志。可以查看 `logs/` 目录下的日志文件。

### Q: 如何处理 API 限流？
A: 系统内置了速率限制处理机制，在配置文件中可以设置每个交易所的 `rateLimit` 参数来控制请求频率。

---

**注意**: 本系统仅供学习和研究使用，请在实盘交易前充分测试并了解相关风险。