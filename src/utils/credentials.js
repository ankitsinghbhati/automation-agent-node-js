/**
 * Browser Automation Agent
 * Credentials utility
 */
const fs = require('fs-extra');
const path = require('path');
const csv = require('csv-parser');
const logger = require('./logger');
const config = require('../../config/settings');

/**
 * Get credentials from CSV file or fallback to default
 * @returns {Promise<Array<Object>>} Array of credential objects
 */
async function getCredentials() {
  try {
    // Check if credentials file exists
    const credentialsFile = path.resolve(process.cwd(), config.credentialsFile);
    const fileExists = await fs.pathExists(credentialsFile);
    
    // Read from CSV if file exists
    if (fileExists) {
      logger.info(`Reading credentials from ${credentialsFile}`);
      return await readCredentialsFromCSV(credentialsFile);
    }
    
    // Otherwise use default credentials
    logger.info('Using default credentials');
    return config.defaultCredentials;
  } catch (error) {
    logger.error(`Failed to get credentials: ${error.message}`);
    return config.defaultCredentials;
  }
}

/**
 * Read credentials from CSV file
 * @param {string} filePath - Path to CSV file
 * @returns {Promise<Array<Object>>} Array of credential objects
 */
function readCredentialsFromCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => {
        // Validate credential data
        if (data.username && data.password) {
          results.push({
            username: data.username,
            password: data.password,
            website: data.website || config.targetUrl,
            retryOnFailure: (data.retry || '').toLowerCase() === 'true'
          });
        } else {
          logger.warn('Skipping invalid credential entry: missing username or password');
        }
      })
      .on('end', () => {
        resolve(results);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
}

module.exports = {
  getCredentials
};
