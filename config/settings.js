/**
 * Browser Automation Agent
 * Settings configuration
 */
require('dotenv').config();

module.exports = {
  // Browser settings
  headless: process.env.HEADLESS !== 'false',
  slowMo: parseInt(process.env.SLOW_MO || '0', 10),
  
  // Target website
  targetUrl: process.env.TARGET_URL || 'https://practice.expandtesting.com/login',
  
  // Credentials settings
  credentialsFile: process.env.CREDENTIALS_FILE || 'data/credentials.csv',
  
  // Selectors settings
  selectorsFile: process.env.SELECTORS_FILE || 'data/selectors.json',
  
  // Default credentials (used if CSV file is not available)
  defaultCredentials: [
    {
      username: 'practice',
      password: 'SuperSecretPassword!',
      website: 'https://practice.expandtesting.com/login',
      retryOnFailure: true
    },
    {
      username: 'test',
      password: 'test',
      website: 'http://testphp.vulnweb.com/login.php',
      retryOnFailure: true
    },
    {
      username: 'student',
      password: 'Password123',
      website: 'https://practicetestautomation.com/practice-test-login/',
      retryOnFailure: true
    }
  ],
  
  // Timeout settings (in milliseconds)
  timeout: {
    navigation: 30000,
    waitForElement: 5000,
    actionDelay: 500
  }
};
