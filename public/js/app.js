/**
 * Mission Control Web Interface
 * Main application logic
 */
class MissionControlApp {
  constructor() {
    this.apiUrl = '/api/v1';
    this.init();
  }

  init() {
    this.bindEvents();
    this.loadDashboard();
  }

  bindEvents() {
    // Market Analysis tab
    document.getElementById('market-analysis-btn')?.addEventListener('click', () => {
      this.loadMarketAnalysis();
    });

    // Strategy Factory tab  
    document.getElementById('strategy-factory-btn')?.addEventListener('click', () => {
      this.loadStrategyFactory();
    });

    // Execution Network tab
    document.getElementById('execution-network-btn')?.addEventListener('click', () => {
      this.loadExecutionNetwork();
    });

    // Learning System tab
    document.getElementById('learning-system-btn')?.addEventListener('click', () => {
      this.loadLearningSystem();
    });

    // Analyze button
    document.getElementById('analyze-btn')?.addEventListener('click', () => {
      this.analyzeSymbol();
    });

    // Create Strategy button
    document.getElementById('create-strategy-btn')?.addEventListener('click', () => {
      this.createStrategy();
    });

    // Execute Order button
    document.getElementById('execute-order-btn')?.addEventListener('click', () => {
      this.executeOrder();
    });
  }

  async loadDashboard() {
    try {
      const response = await fetch(`${this.apiUrl}/health`);
      const data = await response.json();
      
      if (data.status === 'healthy') {
        document.getElementById('status-indicator').className = 'status-indicator healthy';
        document.getElementById('status-text').textContent = 'System Healthy';
      }
    } catch (error) {
      console.error('Failed to load dashboard:', error);
      document.getElementById('status-indicator').className = 'status-indicator error';
      document.getElementById('status-text').textContent = 'System Error';
    }
  }

  async loadMarketAnalysis() {
    try {
      const response = await fetch(`${this.apiUrl}/market-analysis/symbols`);
      const symbols = await response.json();
      
      let symbolOptions = '<option value="">Select Symbol</option>';
      symbols.forEach(symbol => {
        symbolOptions += `<option value="${symbol}">${symbol}</option>`;
      });
      
      document.getElementById('symbol-select').innerHTML = symbolOptions;
      this.showTab('market-analysis');
    } catch (error) {
      console.error('Failed to load market analysis:', error);
    }
  }

  async analyzeSymbol() {
    const symbol = document.getElementById('symbol-select').value;
    const timeframe = document.getElementById('timeframe-select').value;
    
    if (!symbol || !timeframe) {
      alert('Please select symbol and timeframe');
      return;
    }

    try {
      const response = await fetch(`${this.apiUrl}/market-analysis/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ symbol, timeframe })
      });
      
      const analysis = await response.json();
      this.displayAnalysis(analysis);
    } catch (error) {
      console.error('Failed to analyze symbol:', error);
      alert('Analysis failed: ' + error.message);
    }
  }

  displayAnalysis(analysis) {
    const container = document.getElementById('analysis-results');
    container.innerHTML = `
      <div class="analysis-card">
        <h3>${analysis.symbol} - ${analysis.timeframe}</h3>
        <div class="analysis-row">
          <span class="label">Price:</span>
          <span class="value">${analysis.price.toFixed(2)}</span>
        </div>
        <div class="analysis-row">
          <span class="label">Change:</span>
          <span class="value ${analysis.change >= 0 ? 'positive' : 'negative'}">
            ${analysis.change.toFixed(2)}%
          </span>
        </div>
        <div class="analysis-row">
          <span class="label">RSI:</span>
          <span class="value">${analysis.indicators.rsi.toFixed(2)}</span>
        </div>
        <div class="analysis-row">
          <span class="label">Signal:</span>
          <span class="value ${analysis.signals.buySignal ? 'buy' : analysis.signals.sellSignal ? 'sell' : 'neutral'}">
            ${analysis.signals.buySignal ? 'BUY' : analysis.signals.sellSignal ? 'SELL' : 'NEUTRAL'}
          </span>
        </div>
        <div class="analysis-row">
          <span class="label">Risk Level:</span>
          <span class="value ${analysis.risk.riskLevel}">${analysis.risk.riskLevel.toUpperCase()}</span>
        </div>
      </div>
    `;
  }

  async loadStrategyFactory() {
    try {
      const response = await fetch(`${this.apiUrl}/strategy-factory/templates`);
      const templates = await response.json();
      
      let templateOptions = '<option value="">Select Template</option>';
      templates.forEach(template => {
        templateOptions += `<option value="${template.name}">${template.description}</option>`;
      });
      
      document.getElementById('template-select').innerHTML = templateOptions;
      this.showTab('strategy-factory');
    } catch (error) {
      console.error('Failed to load strategy factory:', error);
    }
  }

  async createStrategy() {
    const templateName = document.getElementById('template-select').value;
    
    if (!templateName) {
      alert('Please select a strategy template');
      return;
    }

    try {
      const response = await fetch(`${this.apiUrl}/strategy-factory/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ templateName })
      });
      
      const strategy = await response.json();
      this.displayStrategy(strategy);
    } catch (error) {
      console.error('Failed to create strategy:', error);
      alert('Strategy creation failed: ' + error.message);
    }
  }

  displayStrategy(strategy) {
    const container = document.getElementById('strategy-results');
    container.innerHTML = `
      <div class="strategy-card">
        <h3>Strategy Created: ${strategy.name}</h3>
        <div class="strategy-row">
          <span class="label">ID:</span>
          <span class="value">${strategy.id}</span>
        </div>
        <div class="strategy-row">
          <span class="label">Type:</span>
          <span class="value">${strategy.type}</span>
        </div>
        <div class="strategy-row">
          <span class="label">Parameters:</span>
          <pre class="parameters">${JSON.stringify(strategy.parameters, null, 2)}</pre>
        </div>
      </div>
    `;
  }

  async loadExecutionNetwork() {
    this.showTab('execution-network');
  }

  async executeOrder() {
    const symbol = document.getElementById('order-symbol').value;
    const side = document.getElementById('order-side').value;
    const type = document.getElementById('order-type').value;
    const quantity = parseFloat(document.getElementById('order-quantity').value);
    
    if (!symbol || !side || !type || !quantity) {
      alert('Please fill all order fields');
      return;
    }

    try {
      const response = await fetch(`${this.apiUrl}/execution-network/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ symbol, side, type, quantity })
      });
      
      const result = await response.json();
      this.displayOrderResult(result);
    } catch (error) {
      console.error('Failed to execute order:', error);
      alert('Order execution failed: ' + error.message);
    }
  }

  displayOrderResult(result) {
    const container = document.getElementById('order-results');
    container.innerHTML = `
      <div class="order-card">
        <h3>Order Executed</h3>
        <div class="order-row">
          <span class="label">Status:</span>
          <span class="value ${result.success ? 'success' : 'error'}">
            ${result.success ? 'SUCCESS' : 'FAILED'}
          </span>
        </div>
        ${result.results ? result.results.map(r => `
          <div class="order-row">
            <span class="label">Exchange:</span>
            <span class="value">${r.exchange}</span>
          </div>
          <div class="order-row">
            <span class="label">Status:</span>
            <span class="value ${r.status === 'failed' ? 'error' : 'success'}">${r.status}</span>
          </div>
        `).join('') : ''}
      </div>
    `;
  }

  async loadLearningSystem() {
    this.showTab('learning-system');
  }

  showTab(tabId) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
      tab.style.display = 'none';
    });
    
    // Show selected tab
    document.getElementById(tabId).style.display = 'block';
    
    // Update active button
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
  }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new MissionControlApp();
});