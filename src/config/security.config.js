/**
 * Security Configuration
 * Implements security hardening based on recent OpenClaw vulnerabilities
 */
const config = {
  // File system security
  fileSystem: {
    // Whitelist of allowed directories for file operations
    allowedDirectories: [
      './data',
      './logs', 
      './temp',
      './config'
    ],
    // Blacklist of sensitive directories (absolute paths will be blocked)
    blockedDirectories: [
      '/root/.ssh',
      '/root/.aws',
      '/root/.gnupg',
      '/root/.config',
      '/home',
      '/etc',
      '/var',
      '.git',
      'node_modules'
    ],
    // Maximum file size for reads/writes (10MB)
    maxFileSize: 10 * 1024 * 1024,
    // Disable dangerous file operations
    disableFileDeletion: true,
    disableFileExecution: true
  },

  // Network security
  network: {
    // Whitelist of allowed API endpoints
    allowedDomains: [
      'api.binance.com',
      'api.bybit.com', 
      'www.okx.com',
      'localhost',
      '127.0.0.1'
    ],
    // Maximum request timeout (30 seconds)
    requestTimeout: 30000,
    // Rate limiting (requests per minute per domain)
    rateLimit: 120,
    // Disable external webhook calls by default
    disableWebhooks: true,
    // Require HTTPS for all external requests
    requireHttps: true
  },

  // Environment security
  environment: {
    // Required environment variables
    requiredVars: [
      'NODE_ENV',
      'PORT'
    ],
    // Sensitive environment variables (will be masked in logs)
    sensitiveVars: [
      'BINANCE_API_KEY',
      'BINANCE_API_SECRET',
      'BYBIT_API_KEY',
      'BYBIT_API_SECRET',
      'OKX_API_KEY',
      'OKX_API_SECRET',
      'DATABASE_URL',
      'REDIS_URL'
    ],
    // Default safe values
    defaults: {
      NODE_ENV: 'development',
      PORT: 3000,
      LOG_LEVEL: 'info'
    }
  },

  // Code execution security
  codeExecution: {
    // Disable eval() and Function constructor
    disableDynamicCode: true,
    // Disable child process spawning
    disableChildProcesses: true,
    // Disable require() of external modules at runtime
    disableDynamicRequire: true,
    // Enable strict input validation
    enableInputValidation: true
  },

  // Logging security
  logging: {
    // Mask sensitive data in logs
    maskSensitiveData: true,
    // Maximum log file size (100MB)
    maxLogSize: 100 * 1024 * 1024,
    // Log rotation (keep 10 files)
    logRotation: 10,
    // Disable logging of raw user input
    disableRawInputLogging: true
  },

  // General security
  general: {
    // Enable security headers
    enableSecurityHeaders: true,
    // Disable debug mode in production
    disableDebugInProduction: true,
    // Enable CORS protection
    enableCorsProtection: true,
    // Set secure cookie flags
    enableSecureCookies: true
  }
};

module.exports = config;