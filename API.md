# Mission Control Quant Trading System - API Documentation

## Base URL
`http://localhost:3000/api/v1`

## Authentication
All API endpoints require authentication via API key in the `X-API-Key` header.

## Market Analysis Endpoints

### GET /market/analysis/:symbol
Get market analysis for a specific symbol.

**Parameters:**
- `symbol` (string, required): Trading pair (e.g., "BTC/USDT")
- `timeframe` (string, optional): Timeframe (default: "1h")

**Response:**
```json
{
  "symbol": "BTC/USDT",
  "timeframe": "1h",
  "price": 50500,
  "change": 2.5,
  "indicators": {
    "sma": { "sma20": 49800, "sma50": 48500, "sma200": 45000 },
    "rsi": 65,
    "macd": { "macd": 150, "signal": 120, "histogram": 30 }
  },
  "signals": {
    "trend": "bullish",
    "momentum": "neutral",
    "buySignal": true,
    "sellSignal": false
  }
}
```

### GET /market/symbols
Get list of available trading symbols.

**Response:**
```json
["BTC/USDT", "ETH/USDT", "SOL/USDT"]
```

## Strategy Management Endpoints

### GET /strategies/templates
Get all available strategy templates.

**Response:**
```json
[
  {
    "name": "moving-average-crossover",
    "description": "Simple moving average crossover strategy",
    "parameters": {
      "fastPeriod": 12,
      "slowPeriod": 26,
      "stopLoss": 0.05,
      "takeProfit": 0.1
    }
  }
]
```

### POST /strategies
Create a new strategy.

**Request Body:**
```json
{
  "templateName": "moving-average-crossover",
  "parameters": {
    "fastPeriod": 10,
    "slowPeriod": 30
  },
  "riskSettings": {
    "maxPositionSize": 0.1
  }
}
```

**Response:**
```json
{
  "id": "strat_1234567890",
  "name": "moving-average-crossover",
  "parameters": { ... },
  "status": "active"
}
```

### GET /strategies/:id
Get strategy details.

### PUT /strategies/:id
Update strategy parameters.

### DELETE /strategies/:id
Delete a strategy.

## Execution Endpoints

### POST /orders
Execute a trading order.

**Request Body:**
```json
{
  "symbol": "BTC/USDT",
  "side": "buy",
  "type": "market",
  "quantity": 0.1
}
```

**Response:**
```json
{
  "orderId": "ord_1234567890",
  "status": "executed",
  "results": [ ... ]
}
```

### GET /orders
Get order history.

### GET /orders/:id
Get order details.

### DELETE /orders/:id
Cancel an order.

## Performance Endpoints

### GET /performance/strategy/:strategyId
Get strategy performance metrics.

### GET /performance/portfolio
Get overall portfolio performance.

## WebSocket Endpoints

### ws://localhost:3000/ws/market
Real-time market data stream.

### ws://localhost:3000/ws/orders
Real-time order execution stream.

### ws://localhost:3000/ws/signals
Real-time trading signal stream.