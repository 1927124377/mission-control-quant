/**
 * Security Sandbox
 * Implements security measures to protect against malicious code and unauthorized access
 */
const path = require('path');
const url = require('url');

class SecuritySandbox {
  constructor(config) {
    this.config = config || {};
    this.blockedPaths = [
      '/root/.ssh',
      '/root/.aws',
      '/root/.config',
      '/home/*/.ssh',
      '/home/*/.aws',
      '/etc/shadow',
      '/etc/passwd',
      '.env',
      '.git',
      'node_modules'
    ];
    
    this.allowedDomains = [
      'api.binance.com',
      'api.bybit.com',
      'www.okx.com',
      'api.coingecko.com',
      'api.coinmarketcap.com',
      'localhost',
      '127.0.0.1'
    ];
    
    this.sensitiveKeys = [
      'BINANCE_API_KEY',
      'BINANCE_API_SECRET',
      'BYBIT_API_KEY',
      'BYBIT_API_SECRET',
      'OKX_API_KEY',
      'OKX_API_SECRET',
      'DATABASE_URL',
      'REDIS_URL'
    ];
    
    this.projectRoot = path.resolve(__dirname, '../..');
  }

  /**
   * Validate file path access
   */
  validateFilePath(filePath) {
    if (!filePath) {
      throw new Error('File path is required');
    }

    const resolvedPath = path.resolve(filePath);
    
    // Block sensitive paths
    for (const blocked of this.blockedPaths) {
      if (resolvedPath.includes(blocked)) {
        throw new Error(`Access to sensitive path blocked: ${blocked}`);
      }
    }
    
    // Only allow access within project directory or /tmp for temporary files
    if (!resolvedPath.startsWith(this.projectRoot) && !resolvedPath.startsWith('/tmp')) {
      throw new Error(`File access outside allowed directories blocked: ${resolvedPath}`);
    }
    
    return resolvedPath;
  }

  /**
   * Validate network requests
   */
  validateNetworkRequest(urlString) {
    if (!urlString) {
      throw new Error('URL is required');
    }

    try {
      const parsedUrl = new URL(urlString);
      
      // Block dangerous protocols
      if (['file', 'ftp', 'gopher'].includes(parsedUrl.protocol)) {
        throw new Error(`Dangerous protocol blocked: ${parsedUrl.protocol}`);
      }
      
      // Allow localhost and 127.0.0.1 for development
      if (parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1') {
        return true;
      }
      
      // Check if domain is in allowed list
      if (!this.allowedDomains.includes(parsedUrl.hostname)) {
        throw new Error(`Unauthorized network request to: ${parsedUrl.hostname}`);
      }
      
      return true;
    } catch (error) {
      throw new Error(`Invalid URL format: ${urlString}`);
    }
  }

  /**
   * Sanitize user input
   */
  sanitizeInput(input) {
    if (typeof input !== 'string') {
      return input;
    }
    
    // Remove dangerous patterns
    let sanitized = input
      .replace(/rm\s+-rf/gi, '')
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/DROP\s+TABLE/gi, '')
      .replace(/\.\.\//g, '')
      .replace(/;/g, '');
    
    return sanitized;
  }

  /**
   * Validate environment variables
   */
  validateEnvironmentVariable(key, value) {
    if (!key) {
      throw new Error('Environment variable key is required');
    }
    
    // Check if it's a sensitive key
    if (this.sensitiveKeys.includes(key)) {
      // In development, empty values are allowed but should be warned
      if (process.env.NODE_ENV === 'production' && (!value || value.trim() === '')) {
        throw new Error(`Sensitive environment variable ${key} cannot be empty in production`);
      }
    }
    
    return true;
  }

  /**
   * Get allowed file operations
   */
  getAllowedFileOperations() {
    return {
      read: true,
      write: true,
      delete: false, // Disable delete operations by default
      execute: false // Disable execute operations
    };
  }

  /**
   * Get security status
   */
  getSecurityStatus() {
    return {
      sandboxEnabled: true,
      projectRoot: this.projectRoot,
      allowedDomains: this.allowedDomains,
      sensitiveKeysCount: this.sensitiveKeys.length,
      blockedPathsCount: this.blockedPaths.length
    };
  }
}

module.exports = SecuritySandbox;