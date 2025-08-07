/**
 * Browser Automation Agent
 * Browser management module
 */
const { chromium } = require('playwright');
const logger = require('./utils/logger');
const config = require('../config/settings');

/**
 * Launch a new browser instance
 * @returns {Promise<playwright.Browser>} Browser instance
 */
async function launch() {
  try {
    logger.info('Launching browser');
    
    const browser = await chromium.launch({
      headless: config.headless,
      slowMo: config.slowMo
    });
    
    logger.info('Browser launched successfully');
    return browser;
  } catch (error) {
    logger.error(`Failed to launch browser: ${error.message}`);
    throw error;
  }
}

module.exports = {
  launch
};
