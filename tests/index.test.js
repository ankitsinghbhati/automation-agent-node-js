/**
 * Browser Automation Agent
 * Unit tests
 */
const assert = require('assert');
const browser = require('../src/browser');
const actions = require('../src/actions');
const validators = require('../src/validators');
const selectors = require('../src/selectors');
const { getCredentials } = require('../src/utils/credentials');
const logger = require('../src/utils/logger');
const config = require('../config/settings');
const selectorConfig = require('../config/selectors');

// Mock Playwright page object
const mockPage = {
  url: () => config.targetUrl, // Use the configured target URL
  fill: async () => Promise.resolve(),
  click: async () => Promise.resolve(),
  waitForNavigation: async () => Promise.resolve(),
  waitForSelector: async () => Promise.resolve({ textContent: async () => 'Welcome User' }),
  $: async () => Promise.resolve(true),
  screenshot: async () => Promise.resolve(),
  waitForTimeout: async () => Promise.resolve()
};

// Test suite
async function runTests() {
  console.log('Running browser automation agent tests...');
  
  try {
    // Test credential loading
    console.log('Testing credential loading...');
    await testCredentialLoading();
    
    // Test selector resolution
    console.log('Testing selector resolution...');
    await testSelectorResolution();
    
    // Test login action
    console.log('Testing login action...');
    await testLoginAction();
    
    // Test validation
    console.log('Testing login validation...');
    await testLoginValidation();
    
    // Test logout action
    console.log('Testing logout action...');
    await testLogoutAction();
    
    console.log('All tests completed successfully.');
  } catch (error) {
    console.error(`Test failed: ${error.message}`);
    process.exit(1);
  }
}

// Test credential loading functionality
async function testCredentialLoading() {
  try {
    const credentials = await getCredentials();
    assert(Array.isArray(credentials), 'Credentials should be an array');
    assert(credentials.length > 0, 'Should have at least one credential');
    
    // Check against our predefined credentials in config
    const defaultCreds = config.defaultCredentials;
    assert(defaultCreds.length === credentials.length || 
           (credentials.length >= 3 && defaultCreds.length >= 3), 
           'Should have at least 3 credentials');
    
    // Verify credential structure
    credentials.forEach(cred => {
      assert(cred.username, 'Credential should have username');
      assert(cred.password, 'Credential should have password');
    });
    
    console.log('✓ Credential loading test passed');
  } catch (error) {
    console.error('✗ Credential loading test failed');
    throw error;
  }
}

// Test selector resolution
async function testSelectorResolution() {
  try {
    // Get domain from the target URL in configuration
    const url = new URL(config.targetUrl);
    const domain = url.hostname;
    
    // Verify domain exists in our selector configuration
    assert(selectorConfig[domain] || selectorConfig.default, 
           'Domain should exist in selector configuration');
    
    // Test selectors from our configuration
    const usernameSelector = await selectors.getSelector(domain, 'login.usernameField');
    assert(usernameSelector, 'Username selector should be resolved');
    assert(usernameSelector === (selectorConfig[domain]?.login.usernameField || 
                               selectorConfig.default.login.usernameField), 
           'Username selector should match configuration');
    
    const passwordSelector = await selectors.getSelector(domain, 'login.passwordField');
    assert(passwordSelector, 'Password selector should be resolved');
    assert(passwordSelector === (selectorConfig[domain]?.login.passwordField || 
                               selectorConfig.default.login.passwordField), 
           'Password selector should match configuration');
    
    const submitSelector = await selectors.getSelector(domain, 'login.submitButton');
    assert(submitSelector, 'Submit button selector should be resolved');
    assert(submitSelector === (selectorConfig[domain]?.login.submitButton || 
                             selectorConfig.default.login.submitButton), 
           'Submit selector should match configuration');
    
    const logoutSelector = await selectors.getSelector(domain, 'dashboard.logoutButton');
    assert(logoutSelector, 'Logout selector should be resolved');
    assert(logoutSelector === (selectorConfig[domain]?.dashboard.logoutButton || 
                             selectorConfig.default.dashboard.logoutButton), 
           'Logout selector should match configuration');
    
    console.log('✓ Selector resolution test passed');
  } catch (error) {
    console.error('✗ Selector resolution test failed');
    throw error;
  }
}

// Test login action
async function testLoginAction() {
  try {
    // Use one of our predefined credentials
    const credentials = await getCredentials();
    assert(credentials.length > 0, 'No credentials available for testing');
    const credential = credentials[0];
    
    // Test login with actual credential
    const result = await actions.performLogin(mockPage, credential);
    assert(result.success === true, 'Login should succeed with mocked page');
    
    console.log(`✓ Login action test passed using credential: ${credential.username}`);
  } catch (error) {
    console.error('✗ Login action test failed');
    throw error;
  }
}

// Test login validation
async function testLoginValidation() {
  try {
    const result = await validators.validateLogin(mockPage);
    assert(result.success === true, 'Validation should succeed with mocked page');
    
    console.log('✓ Login validation test passed');
  } catch (error) {
    console.error('✗ Login validation test failed');
    throw error;
  }
}

// Test logout action
async function testLogoutAction() {
  try {
    const result = await actions.performLogout(mockPage);
    assert(result.success === true, 'Logout should succeed with mocked page');
    
    console.log('✓ Logout action test passed');
  } catch (error) {
    console.error('✗ Logout action test failed');
    throw error;
  }
}

// Run the tests
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = {
  runTests,
  testCredentialLoading,
  testSelectorResolution,
  testLoginAction,
  testLoginValidation,
  testLogoutAction
};
