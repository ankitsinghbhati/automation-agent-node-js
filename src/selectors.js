/**
 * Browser Automation Agent
 * Selector utilities module
 */
const logger = require('./utils/logger');
const configSelectors = require('../config/selectors');

/**
 * Extract domain from a URL for selector matching
 * 
 * @param {string} url - Full URL
 * @returns {string} Extracted domain for selector matching
 */
function extractDomain(url) {
  try {
    // Handle case where URL might be passed directly
    const hostname = url.includes('://') ? new URL(url).hostname : url;
    
    // Remove www. prefix if present
    let domain = hostname.replace(/^www\./, '');
    
    // Log available selectors for debugging
    logger.debug(`Available selector domains: ${Object.keys(configSelectors).join(', ')}`);
    logger.debug(`Extracted domain for matching: ${domain}`);
    
    return domain;
  } catch (error) {
    logger.warn(`Error extracting domain from ${url}: ${error.message}`);
    return url;
  }
}

/**
 * Get selector for a specific domain and element path
 * 
 * @param {string} domainOrUrl - Website domain or URL
 * @param {string} selectorPath - Dot-notation path to selector (e.g., 'login.usernameField')
 * @param {boolean} [required=true] - Whether the selector is required (throws if not found)
 * @returns {Promise<string>} The selector string
 */
async function getSelector(domainOrUrl, selectorPath, required = true) {
  try {
    // Extract clean domain from URL or domain string
    const cleanDomain = extractDomain(domainOrUrl);
    
    // Split the selector path into parts
    const pathParts = selectorPath.split('.');
    
    // Check for domain-specific selector
    let config = configSelectors[cleanDomain];
    let selector;
    
    if (config) {
      // Navigate down the path in domain-specific config
      selector = pathParts.reduce((obj, part) => obj && obj[part], config);
      
      // Log if we found a domain-specific selector
      if (selector !== undefined && selector !== null) {
        logger.debug(`Found domain-specific selector for ${selectorPath} in domain ${cleanDomain}`);
      }
    }
    
    // If no domain-specific selector or not found, use default
    if ((selector === undefined || selector === null) && configSelectors.default) {
      selector = pathParts.reduce((obj, part) => obj && obj[part], configSelectors.default);
      
      // Log if we found a default selector as fallback
      if (selector !== undefined && selector !== null) {
        logger.debug(`Using default selector for ${selectorPath} as fallback`);
      }
    }
    
    // If selector is still not found
    if ((selector === undefined || selector === null) && required) {
      throw new Error(`Selector not found: ${selectorPath} for domain ${cleanDomain}`);
    }
    
    return selector || false;
  } catch (error) {
    if (required) {
      logger.error(`Failed to get selector: ${error.message}`);
      throw error;
    }
    return false;
  }
}

/**
 * Get element using flexible selector strategies
 * 
 * @param {playwright.Page} page - Playwright page object
 * @param {string} selector - Selector string
 * @param {Object} options - Options for element selection
 * @returns {Promise<playwright.ElementHandle|null>} Element handle
 */
async function getElement(page, selector, options = {}) {
  const { timeout = 5000, visible = true } = options;
  
  try {
    // Try different selector types in order of preference
    if (selector.startsWith('#') || selector.startsWith('.') || selector.includes('[')) {
      // CSS selector
      return await page.waitForSelector(selector, { timeout, state: visible ? 'visible' : 'attached' });
    } else if (selector.startsWith('//')) {
      // XPath selector
      return await page.waitForSelector(`xpath=${selector}`, { timeout, state: visible ? 'visible' : 'attached' });
    } else {
      // Text content
      return await page.waitForSelector(`text="${selector}"`, { timeout, state: visible ? 'visible' : 'attached' });
    }
  } catch (error) {
    logger.debug(`Element not found with selector: ${selector}`);
    return null;
  }
}

module.exports = {
  getSelector,
  getElement,
  extractDomain
};
