/**
 * Browser Automation Agent
 * Login/Logout actions module
 */
const logger = require('./utils/logger');
const selectors = require('./selectors');

/**
 * Perform login operation
 * @param {playwright.Page} page - Playwright page object
 * @param {Object} credential - Login credentials
 * @returns {Promise<Object>} Login result
 */
async function performLogin(page, credential) {
  try {
    logger.info(`Attempting login for user: ${credential.username}`);
    
    // Get domain from current page
    const domain = new URL(page.url()).hostname;
    
    // Get selectors for the current domain
    const usernameSelector = await selectors.getSelector(domain, 'login.usernameField');
    const passwordSelector = await selectors.getSelector(domain, 'login.passwordField');
    const submitSelector = await selectors.getSelector(domain, 'login.submitButton');
    
    // Fill the username field
    await page.fill(usernameSelector, credential.username);
    logger.debug('Username entered');
    
    // Fill the password field
    await page.fill(passwordSelector, credential.password);
    logger.debug('Password entered');
    
    // Submit the form
    await page.click(submitSelector);
    logger.info('Login form submitted');
    
    // Wait for navigation
    await page.waitForNavigation({ waitUntil: 'networkidle' }).catch(() => {
      logger.debug('No navigation occurred after login, continuing...');
    });
    
    return { success: true };
  } catch (error) {
    logger.error(`Login failed: ${error.message}`);
    
    // Retry logic can be implemented here
    if (credential.retryOnFailure) {
      logger.info('Retrying login...');
      // Implement retry logic
    }
    
    return { success: false, error: error.message };
  }
}

/**
 * Perform logout operation
 * @param {playwright.Page} page - Playwright page object
 * @returns {Promise<Object>} Logout result
 */
async function performLogout(page) {
  try {
    logger.info('Attempting to logout');
    
    // Get domain from current page
    const domain = new URL(page.url()).hostname;
    
    // Get logout selector for the current domain
    const logoutSelector = await selectors.getSelector(domain, 'dashboard.logoutButton');
    
    // If logout selector isn't available, we can't proceed
    if (!logoutSelector) {
      throw new Error(`No logout selector found for domain: ${domain}`);
    }
    
    // Check if there's a user menu that needs to be opened first
    // This is completely optional - if it's not found or fails, we'll just try the direct logout
    try {
      const userMenuSelector = await selectors.getSelector(domain, 'dashboard.userMenu', false);
      
      if (userMenuSelector) {
        logger.debug('User menu found, attempting to open before logout');
        await page.click(userMenuSelector);
        logger.debug('User menu opened successfully');
        await page.waitForTimeout(500); // Brief pause for menu animation
      } else {
        logger.warn('No user menu selector found, proceeding to direct logout');
      }
    } catch (menuError) {
      // Any errors with the user menu are non-critical
      logger.debug(`User menu handling failed, proceeding to direct logout: ${menuError.message}`);
    }
    
    logger.debug(`Using logout selector: ${logoutSelector}`);
    try {
      await page.click(logoutSelector);
      
      // Wait for navigation after logout
      await page.waitForNavigation({ waitUntil: 'networkidle' }).catch(() => {
        logger.debug('No navigation occurred after logout, continuing...');
      });
    } catch (logoutError) {
      logger.error(`Failed to click logout button: ${logoutError.message}`);
      throw logoutError; // Re-throw as this is a critical failure
    }
    
    logger.info('Logout successful');
    return { success: true }; 
  } catch (error) {
    logger.error(`Logout failed: ${error.message}`);
    return { success: false, error: error.message };
  }
}

module.exports = {
  performLogin,
  performLogout
};
