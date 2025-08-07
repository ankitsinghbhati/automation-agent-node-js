/**
 * Browser Automation Agent
 * Winston Logger implementation
 */
const fs = require('fs-extra');
const path = require('path');
const winston = require('winston');
const { format, transports } = winston;

// Create logs directory if it doesn't exist
const logsDir = path.join(process.cwd(), 'results', 'logs');
fs.ensureDirSync(logsDir);

// Generate log filename with timestamp
const logFile = path.join(logsDir, `run-${new Date().toISOString().replace(/[:.]/g, '-')}.log`);

// Define custom log format
const customFormat = format.printf(({ level, message, timestamp }) => {
  return `[${timestamp}] [${level.toUpperCase()}] ${message}`;
});

// Get log level from environment or use default
const logLevel = process.env.LOG_LEVEL ? process.env.LOG_LEVEL.toLowerCase() : 'info';

// Create Winston logger
const logger = winston.createLogger({
  level: logLevel,
  format: format.combine(
    format.timestamp(),
    customFormat
  ),
  transports: [
    // Console transport with colors
    new transports.Console({
      format: format.combine(
        format.colorize(),
        format.timestamp(),
        customFormat
      )
    }),
    // File transport
    new transports.File({ 
      filename: logFile,
      format: format.combine(
        format.timestamp(),
        customFormat
      )
    })
  ]
});

// Export logger with methods that match our original interface
module.exports = {
  error: (message) => logger.error(message),
  warn: (message) => logger.warn(message),
  info: (message) => logger.info(message),
  debug: (message) => logger.debug(message)
};

