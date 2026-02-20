/**
 * Security Sandbox Tests
 */
const SecuritySandbox = require('../sandbox');

describe('SecuritySandbox', () => {
  let sandbox;

  beforeEach(() => {
    sandbox = new SecuritySandbox();
  });

  test('should allow safe file operations', () => {
    const projectRoot = '/root/.openclaw/workspace/mission-control-quant';
    const safePaths = [
      `${projectRoot}/data/market-data.json`,
      `${projectRoot}/config/settings.json`,
      `${projectRoot}/logs/app.log`
    ];

    safePaths.forEach(path => {
      expect(() => sandbox.validateFilePath(path)).not.toThrow();
    });
  });

  test('should block dangerous file operations', () => {
    const dangerousPaths = [
      '/root/.ssh/id_rsa',
      '/etc/passwd',
      '/home/user/.env',
      '../../../../etc/passwd'
    ];

    dangerousPaths.forEach(path => {
      expect(() => sandbox.validateFilePath(path)).toThrow();
    });
  });

  test('should validate network requests', () => {
    const allowedUrls = [
      'https://api.binance.com',
      'https://api.bybit.com',
      'https://www.okx.com',
      'https://api.coingecko.com'
    ];

    allowedUrls.forEach(url => {
      expect(() => sandbox.validateNetworkRequest(url)).not.toThrow();
    });
  });

  test('should block unauthorized network requests', () => {
    const blockedUrls = [
      'http://malicious-site.com/steal-data',
      'https://unknown-api.com',
      'ftp://suspicious-server.com'
    ];

    blockedUrls.forEach(url => {
      expect(() => sandbox.validateNetworkRequest(url)).toThrow();
    });
  });

  test('should sanitize user input', () => {
    const maliciousInputs = [
      'rm -rf /',
      '<script>alert("xss")</script>',
      'DROP TABLE users;',
      '../../../../etc/passwd'
    ];

    maliciousInputs.forEach(input => {
      const sanitized = sandbox.sanitizeInput(input);
      expect(sanitized).not.toContain('rm -rf');
      expect(sanitized).not.toContain('<script>');
      expect(sanitized).not.toContain('DROP TABLE');
      // Path traversal should be handled by file validation, not input sanitization
    });
  });

  test('should validate environment variables', () => {
    const validEnv = {
      NODE_ENV: 'production',
      PORT: '3000',
      LOG_LEVEL: 'info'
    };

    Object.entries(validEnv).forEach(([key, value]) => {
      expect(() => sandbox.validateEnvironmentVariable(key, value)).not.toThrow();
    });

    // Empty API keys should be allowed (they'll be handled by config validation)
    expect(() => sandbox.validateEnvironmentVariable('BINANCE_API_KEY', '')).not.toThrow();
  });
});