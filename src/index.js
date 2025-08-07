/**
 * Browser Automation Agent
 * Main entry point for the application
 */
require('dotenv').config();
const fs = require('fs-extra');
const path = require('path');
const browser = require('./browser');
const actions = require('./actions');
const validators = require('./validators');
const logger = require('./utils/logger');
const { getCredentials } = require('./utils/credentials');
const config = require('../config/settings');

async function runTests() {
  logger.info('Starting browser automation tests');
  
  // Get credentials
  const credentials = await getCredentials();
  logger.info(`Loaded ${credentials.length} sets of credentials`);
  
  if (credentials.length === 0) {
    logger.error('No credentials found. Exiting...');
    return;
  }
  
  // Initialize results container
  const results = [];
  
  // Launch browser
  const browserInstance = await browser.launch();
  
  try {
    // Process each credential set
    for (const [index, credential] of credentials.entries()) {
      logger.info(`Testing credential set ${index + 1}/${credentials.length}: ${credential.username}`);
      
      // Create a new page for each test
      const page = await browserInstance.newPage();
      
      try {
        // Navigate to the login page (use credential-specific website if available, otherwise use default)
        const targetUrl = credential.website || config.targetUrl;
        logger.info(`Navigating to: ${targetUrl}`);
        await page.goto(targetUrl);
        
        // Perform login
        const loginResult = await actions.performLogin(page, credential);
        
        // Validate login success
        const validationResult = await validators.validateLogin(page);
        
        // Log out if login was successful
        let logoutResult = { success: false, error: 'Login failed, logout not attempted' };
        if (validationResult.success) {
          logoutResult = await actions.performLogout(page);
        }
        
        // Record test results
        results.push({
          credential: credential.username,
          timestamp: new Date().toISOString(),
          login: loginResult,
          validation: validationResult,
          logout: logoutResult,
          success: loginResult.success && validationResult.success && logoutResult.success
        });
        
      } catch (error) {
        logger.error(`Test failed for ${credential.username}: ${error.message}`);
        results.push({
          credential: credential.username,
          timestamp: new Date().toISOString(),
          error: error.message,
          success: false
        });
      } finally {
        // Close the page
        await page.close();
      }
    }
  } catch (error) {
    logger.error(`Test execution error: ${error.message}`);
  } finally {
    // Close browser
    await browserInstance.close();
    
    // Save results to file
    const resultsPath = path.join(process.cwd(), 'results', 'results.json');
    await fs.ensureDir(path.dirname(resultsPath));
    await fs.writeJSON(resultsPath, {
      summary: {
        total: results.length,
        successful: results.filter(r => r.success).length,
        failed: results.filter(r => !r.success).length
      },
      timestamp: new Date().toISOString(),
      results
    }, { spaces: 2 });
    
    logger.info(`Tests completed. Results saved to ${resultsPath}`);
  }
}

// Run the tests
runTests().catch(error => {
  logger.error(`Fatal error: ${error.message}`);
  process.exit(1);
});
