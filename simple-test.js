// Simple test to verify the market analysis engine structure
const fs = require('fs');
const path = require('path');

console.log('Testing Mission Control Quant Trading System structure...');

// Check if all required files exist
const requiredFiles = [
  'README.md',
  '.gitignore',
  '.env.example',
  'package.json',
  'jest.config.js',
  'src/market-analysis/index.js',
  'src/market-analysis/data-collector.js',
  'src/market-analysis/indicators.js',
  'src/market-analysis/market-analyzer.js',
  'src/config/market-analysis.config.js'
];

let allFilesExist = true;
requiredFiles.forEach(file => {
  const fullPath = path.join(__dirname, file);
  if (fs.existsSync(fullPath)) {
    console.log(`✅ ${file} exists`);
  } else {
    console.log(`❌ ${file} missing`);
    allFilesExist = false;
  }
});

if (allFilesExist) {
  console.log('\n✅ All core files created successfully!');
  console.log('✅ Market Analysis Engine structure is ready');
  
  // Test importing the main module
  try {
    const MarketAnalysisEngine = require('./src/market-analysis');
    console.log('✅ MarketAnalysisEngine module imports successfully');
  } catch (error) {
    console.log('⚠️  Module import failed (expected without dependencies):', error.message);
  }
} else {
  console.log('\n❌ Some files are missing');
}

console.log('\nNext steps:');
console.log('1. Install dependencies: npm install');
console.log('2. Run tests: npm test');
console.log('3. Configure .env file with your API keys');