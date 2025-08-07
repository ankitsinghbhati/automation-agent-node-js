/**
 * Browser Automation Agent
 * Validation module
 */
const logger = require('./utils/logger');
const selectors = require('./selectors');
const path = require('path');
const fs = require('fs-extra');

/**
 * Validate successful login
 * @param {playwright.Page} page - Playwright page object
 * @returns {Promise<Object>} Validation result
 */
async function validateLogin(page) {
  try {
    logger.info('Validating login success');
    
    // Get domain from current page
    const domain = new URL(page.url()).hostname;
    
    // Get validation element selector
    const validationSelector = await selectors.getSelector(domain, 'dashboard.validationElement');
    
    // Wait for the validation element to be visible
    const element = await page.waitForSelector(validationSelector, { 
      state: 'visible',
      timeout: 5000 
    });
    
    if (!element) {
      logger.error('Validation element not found after login');
      await saveScreenshot(page, 'login-validation-failed');
      return { success: false, error: 'Validation element not found' };
    }
    
    // Get text content if applicable
    let validationText = '';
    try {
      validationText = await element.textContent();
      logger.info(`Found validation element with text: ${validationText}`);
    } catch (error) {
      logger.debug('Could not get text content from validation element');
    }
    
    logger.info('Login validated successfully');
    return { 
      success: true,
      validationText: validationText.trim()
    };
  } catch (error) {
    logger.error(`Login validation failed: ${error.message}`);
    await saveScreenshot(page, 'login-validation-failed');
    return { success: false, error: error.message };
  }
}

/**
 * Validate successful logout
 * @param {playwright.Page} page - Playwright page object
 * @returns {Promise<Object>} Validation result
 */
async function validateLogout(page) {
  try {
    logger.info('Validating logout success');
    
    // Get domain from current page
    const domain = new URL(page.url()).hostname;
    
    // Method 1: Check for login page elements
    try {
      const usernameSelector = await selectors.getSelector(domain, 'login.usernameField');
      const element = await page.waitForSelector(usernameSelector, { 
        state: 'visible',
        timeout: 3000 
      });
      
      if (element) {
        logger.info('Logout validated: Login form is visible');
        return { success: true };
      }
    } catch (error) {
      logger.debug('Login form not found after logout, trying alternative validation');
    }
    
    // Method 2: Check URL for login path
    const currentUrl = page.url().toLowerCase();
    if (currentUrl.includes('login') || currentUrl.includes('signin') || currentUrl.includes('auth')) {
      logger.info('Logout validated: URL indicates login page');
      return { success: true };
    }
    
    // Method 3: Check for absence of dashboard elements
    try {
      const dashboardElement = await selectors.getSelector(domain, 'dashboard.validationElement');
      const element = await page.$(dashboardElement);
      
      if (!element) {
        logger.info('Logout validated: Dashboard elements not found');
        return { success: true };
      }
    } catch (error) {
      logger.debug('Could not check for dashboard elements');
    }
    
    logger.error('Could not validate logout success');
    await saveScreenshot(page, 'logout-validation-failed');
    return { success: false, error: 'Could not validate logout' };
  } catch (error) {
    logger.error(`Logout validation failed: ${error.message}`);
    await saveScreenshot(page, 'logout-validation-failed');
    return { success: false, error: error.message };
  }
}

/**
 * Save screenshot for debugging purposes
 * @param {playwright.Page} page - Playwright page object
 * @param {string} name - Screenshot name prefix
 */
async function saveScreenshot(page, name) {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const screenshotDir = path.join(process.cwd(), 'results', 'screenshots');
    await fs.ensureDir(screenshotDir);
    
    const screenshotPath = path.join(screenshotDir, `${name}-${timestamp}.png`);
    await page.screenshot({ path: screenshotPath });
    logger.info(`Screenshot saved: ${screenshotPath}`);
  } catch (error) {
    logger.error(`Failed to save screenshot: ${error.message}`);
  }
}

module.exports = {
  validateLogin,
  validateLogout,
  saveScreenshot
};
