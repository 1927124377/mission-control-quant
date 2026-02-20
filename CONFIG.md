# Mission Control 配置指南

## 📁 目录结构

```
mission-control-quant/
├── .env                    # 环境变量配置文件（从 .env.example 复制）
├── .env.example           # 环境变量模板
├── src/config/            # 模块配置文件
│   ├── index.js          # 主配置入口
│   ├── market-analysis.config.js    # 市场分析配置
│   ├── strategy-factory.config.js   # 策略工厂配置  
│   ├── execution-network.config.js  # 执行网络配置
│   └── learning-system.config.js    # 学习系统配置
└── package.json          # 依赖和脚本配置
```

## 🔧 环境变量配置

复制 `.env.example` 到 `.env` 并填写您的凭据：

```bash
cp .env.example .env
nano .env
```

### 必需的环境变量

#### 交易所 API Keys
```env
# Binance (必需)
BINANCE_API_KEY=your_binance_api_key_here
BINANCE_API_SECRET=your_binance_api_secret_here

# Bybit (可选)
BYBIT_API_KEY=your_bybit_api_key_here  
BYBIT_API_SECRET=your_bybit_api_secret_here

# OKX (可选)
OKX_API_KEY=your_okx_api_key_here
OKX_API_SECRET=your_okx_api_secret_here
```

#### 数据库配置
```env
# PostgreSQL (推荐用于生产环境)
DATABASE_URL=postgresql://username:password@localhost:5432/mission_control

# Redis (用于缓存)
REDIS_URL=redis://localhost:6379
```

#### 应用设置
```env
# 服务器端口
PORT=3000

# 运行环境
NODE_ENV=development  # 或 production

# 日志级别
LOG_LEVEL=info        # debug, info, warn, error
```

## ⚙️ 模块配置详解

### 1. 市场分析引擎配置 (`src/config/market-analysis.config.js`)

```javascript
const config = {
  // 支持的交易所
  exchanges: {
    binance: { enabled: true, rateLimit: 1200 },
    bybit: { enabled: true, rateLimit: 100 },
    okx: { enabled: true, rateLimit: 20 }
  },

  // 技术指标参数
  indicators: {
    sma: [20, 50, 200],           // 移动平均线周期
    ema: [12, 26, 50],            // 指数移动平均线周期
    rsi: { period: 14, overbought: 70, oversold: 30 },
    macd: { fast: 12, slow: 26, signal: 9 },
    bollingerBands: { period: 20, stdDev: 2 },
    atr: { period: 14 }
  },

  // 市场数据设置
  marketData: {
    timeframes: ['1m', '5m', '15m', '1h', '4h', '1d'],
    maxHistoricalBars: 1000,
    updateIntervalMs: 5000,        // 5秒更新一次
    cacheTtlMs: 60000              // 缓存1分钟
  },

  // 风险管理
  risk: {
    maxCorrelation: 0.8,           // 最大相关性
    volatilityThreshold: 0.05,     // 波动性阈值
    volumeThreshold: 1000,         // 最小交易量
    liquidityThreshold: 10000      // 最小流动性
  }
};
```

### 2. 策略工厂配置 (`src/config/strategy-factory.config.js`)

```javascript
const config = {
  // 回测设置
  backtesting: {
    initialCapital: 10000,         // 初始资金
    riskPerTrade: 0.02,           // 单笔交易风险
    maxDrawdown: 0.2,             // 最大回撤限制
    commission: 0.001             // 交易手续费
  },

  // 优化设置
  optimization: {
    gridSearch: {
      maxCombinations: 1000       // 网格搜索最大组合数
    },
    randomSearch: {
      iterations: 100             // 随机搜索迭代次数
    },
    geneticAlgorithm: {
      populationSize: 50,         // 种群大小
      generations: 20,            // 代数
      mutationRate: 0.1           // 变异率
    }
  },

  // 策略模板
  templates: {
    movingAverageCrossover: { enabled: true },
    rsiStrategy: { enabled: true },
    bollingerBands: { enabled: true }
  }
};
```

### 3. 执行网络配置 (`src/config/execution-network.config.js`)

```javascript
const config = {
  // 路由策略
  routing: {
    strategy: 'best_price',       // best_price, split, primary
    primaryExchange: 'binance'    // 主要交易所
  },

  // 风险管理
  risk: {
    maxPositionSize: 0.1,         // 最大仓位比例
    maxDailyLoss: 0.02,          // 最大日亏损
    maxVolatility: 0.1,          // 最大波动性
    minLiquidity: 10000          // 最小流动性
  },

  // 安全设置
  security: {
    enabled: true                // 启用安全沙箱
  }
};
```

### 4. 学习系统配置 (`src/config/learning-system.config.js`)

```javascript
const config = {
  // 自动调优设置
  autoTune: {
    enabled: true,               // 启用自动调优
    minConfidence: 0.7           // 最小置信度
  },

  // 性能阈值
  thresholds: {
    maxDrawdown: 0.15,           // 最大回撤阈值
    minWinRate: 0.4,             // 最小胜率
    minProfitFactor: 1.5,        // 最小利润因子
    minSharpeRatio: 1.0          // 最小夏普比率
  },

  // 机器学习模型
  models: {
    strategyPerformance: { enabled: true },
    marketRegime: { enabled: true },
    riskAssessment: { enabled: true }
  }
};
```

## 🛡️ 安全配置

### 文件访问控制
- 所有文件操作都通过安全沙箱
- 只允许访问项目目录内的文件
- 自动阻止对敏感路径的访问（`.ssh`, `.env`, 钱包文件等）

### 网络请求验证
- 只允许连接到授权的交易所 API
- URL 验证防止 SSRF 攻击
- 请求过滤阻止未授权的网络请求

### 输入验证
- 自动清理包含恶意代码的输入
- 环境变量验证确保安全性
- 数据消毒防止注入攻击

## 🚀 启动配置

### 开发环境
```bash
# 安装依赖
npm install

# 复制配置模板
cp .env.example .env

# 编辑配置
nano .env

# 启动应用
npm start
```

### 生产环境
```bash
# 安装生产依赖
npm install --production

# 配置环境变量
export NODE_ENV=production
export DATABASE_URL=your_production_database_url

# 启动应用
npm start
```

## 📊 监控和日志

### 日志级别
- `debug`: 详细调试信息
- `info`: 一般信息（默认）
- `warn`: 警告信息  
- `error`: 错误信息

### 性能监控
- 内存使用情况
- CPU 使用率
- API 响应时间
- 交易执行延迟

## 🔧 故障排除

### 常见问题

**1. API Key 错误**
- 检查 `.env` 文件中的 API keys
- 确保 API keys 有正确的权限（读取市场数据、交易等）
- 验证交易所是否支持您的地区

**2. 数据库连接失败**
- 检查 `DATABASE_URL` 配置
- 确保数据库服务正在运行
- 验证用户名和密码正确

**3. 内存不足**
- 减少 `maxHistoricalBars` 配置
- 降低 `cacheTtlMs` 值
- 增加服务器内存或使用 Redis 缓存

**4. 网络超时**
- 增加交易所的 `rateLimit` 值
- 检查网络连接
- 考虑使用代理服务器

## 📈 性能调优

### 内存优化
```javascript
// 减少历史数据保留量
marketData: {
  maxHistoricalBars: 500,        // 默认1000，可减少到500
  cacheTtlMs: 30000              // 默认60000，可减少到30000
}
```

### CPU 优化
```javascript
// 减少技术指标计算频率
marketData: {
  updateIntervalMs: 10000        // 默认5000，可增加到10000
}

// 简化策略逻辑
optimization: {
  gridSearch: {
    maxCombinations: 500         // 默认1000，可减少到500
  }
}
```

## 🔄 配置热重载

Mission Control 支持配置热重载，修改配置文件后无需重启应用。

**注意**: 某些关键配置（如数据库连接、API keys）仍需要重启应用才能生效。

---

> **重要提示**: 请勿将 `.env` 文件提交到版本控制系统。确保 `.gitignore` 包含 `.env` 条目。