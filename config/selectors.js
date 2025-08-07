/**
 * Browser Automation Agent
 * Selectors configuration
 * 
 * This module handles loading selectors for different websites.
 * Selectors can be loaded from a JSON file or fallback to defaults.
 */

const fs = require('fs-extra');
const path = require('path');
const logger = require('../src/utils/logger');

// Default selectors (fallback if file doesn't exist)
const defaultSelectors = {
  // Default selectors (fallback)
  "default": {
    login: {
      usernameField: "#username, input[name='username'], input[type='email'], input[name='email']",
      passwordField: "#password, input[name='password'], input[type='password']",
      submitButton: "button[type='submit'], input[type='submit'], .login-button, #login-button"
    },
    dashboard: {
      // User menu might need to be clicked before accessing logout
      userMenu: false,
      // Validation element confirms successful login
      validationElement: ".dashboard-title, .welcome-message, .user-profile, .welcome, h1",
      // Logout button/link
      logoutButton: ".logout, .logout-btn, a:contains('Logout'), button:contains('Log out'), .log-out-link"
    }
  },
  
  // Demo site selectors
  "applitools.com": {
    login: {
      usernameField: "#username",
      passwordField: "#password",
      submitButton: "#log-in"
    },
    dashboard: {
      userMenu: false, // No user menu needed
      validationElement: ".logged-user-name, .font-bold",
      logoutButton: "#log-out"
    }
  },
  
  // Demo site selectors with different domain format
  "demo.applitools.com": {
    login: {
      usernameField: "#username",
      passwordField: "#password",
      submitButton: "#log-in"
    },
    dashboard: {
      userMenu: false,
      validationElement: ".logged-user-name",
      logoutButton: "#log-out"
    }
  }
};

// Get settings configuration
const config = require('./settings');
const selectorsFilePath = path.resolve(process.cwd(), config.selectorsFile);

/**
 * Load selectors from the JSON file
 * @returns {Object} Selectors by website domain
 */
function loadSelectorsFromFile() {
  try {
    if (fs.existsSync(selectorsFilePath)) {
      logger.info(`Loading selectors from ${selectorsFilePath}`);
      const selectorsJson = fs.readFileSync(selectorsFilePath, 'utf8');
      const fileSelectors = JSON.parse(selectorsJson);
      
      // Merge with default selectors to ensure we have fallbacks
      return { ...defaultSelectors, ...fileSelectors };
    } else {
      logger.warn(`Selectors file not found at ${selectorsFilePath}, using default selectors`);
      return defaultSelectors;
    }
  } catch (error) {
    logger.error(`Error loading selectors file: ${error.message}`);
    return defaultSelectors;
  }
}

// Export the loaded selectors
module.exports = loadSelectorsFromFile();
