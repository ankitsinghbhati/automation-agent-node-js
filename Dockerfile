# Use the official Playwright image which includes all browser dependencies
FROM mcr.microsoft.com/playwright:v1.49.1-jammy

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install app dependencies
RUN npm ci

# Browsers are pre-installed in the official Playwright image

# Copy app source
COPY . .

# Create results directory with correct permissions
RUN mkdir -p ./results/logs ./results/screenshots && chmod -R 777 ./results

# Set environment variables
ENV NODE_ENV=production
ENV HEADLESS=true

# Command to run the application
CMD ["node", "src/index.js"]
