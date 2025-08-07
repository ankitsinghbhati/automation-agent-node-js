# Browser Automation Agent

A Node.js-based browser automation tool that simulates end-to-end login/logout testing scenarios through automated browser interactions.

## Features

- Automatically launches a browser using Playwright
- Performs login operations using credentials from a CSV file or environment variables
- Validates successful login by checking for expected elements
- Performs logout operations
- Supports multiple login/logout cycles with different credentials
- Outputs structured test results to console and JSON file
- Configurable for different websites using selector configurations
- Dockerized for easy setup and execution

## Project Structure

```
test_playwright/
├── src/                  # Source code
│   ├── index.js          # Main entry point
│   ├── browser.js        # Browser setup and management
│   ├── actions.js        # Login/logout actions
│   ├── validators.js     # Success/failure validation
│   ├── selectors.js      # Selector utilities
│   └── utils/            # Utility modules
│       ├── logger.js     # Logging utility
│       └── credentials.js # Credential management
├── data/                 # Data files
│   └── credentials.csv   # User credentials CSV
├── config/               # Configuration files
│   ├── settings.js       # Application settings
│   └── selectors.js      # Website selectors
├── results/              # Test results
│   ├── logs/             # Log files
│   ├── screenshots/      # Error screenshots
│   └── results.json      # Test results output
├── package.json          # Node.js package file
├── sample.env            # Sample environment variables
├── Dockerfile            # Docker configuration
├── docker-compose.yml    # Docker Compose setup
└── README.md             # Project documentation
```

## Prerequisites

- Node.js 18+
- npm 6+
- Docker and Docker Compose (for containerized execution)

## Setup Instructions

### Local Setup

1. **Clone the repository:**

   ```bash
   git clone git@github.com:ankitsinghbhati/automation-agent-node-js.git
   cd automation-agent-node-js
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Install Playwright browsers:**

   ```bash
   npx playwright install
   ```
   
   Note: This step is only required for local development. When using Docker, browsers are pre-installed in the official Playwright image.

4. **Configure environment variables:**

   Copy the sample environment file and adjust as needed:

   ```bash
   cp sample.env .env
   ```

5. **Customize credentials:**

   Edit the `data/credentials.csv` file to include your test credentials:

   ```
   username,password,website,retry
   user1,pass1,https://example.com,true
   user2,pass2,https://example.com,true
   ```

6. **Customize selectors (if needed):**

   Edit the `config/selectors.js` file to add selectors for your target website.

### Docker Setup

1. **Clone the repository:**

   ```bash
   git clone git@github.com:ankitsinghbhati/automation-agent-node-js.git
   cd automation-agent-node-js
   ```

2. **Configure environment variables:**

   Edit the environment variables in `docker-compose.yml` or create a `.env` file.

3. **Customize credentials:**

   Edit the `data/credentials.csv` file as described above.
   
4. **Docker configuration:**

   The project uses the official Playwright Docker image which includes all necessary browser dependencies. No additional browser installation is needed.

## Running the Test Bot

### Local Execution

Run the application with:

```bash
node src/index.js
```

Or using the npm script:

```bash
npm start
```

### Docker Execution

Build and run the Docker container:

```bash
# Build the Docker image
docker-compose build

# Run the tests
docker-compose up

# Or run in detached mode
docker-compose up -d
```

## Output and Results

- The application generates structured test results in `results/results.json`
- Log files are saved in `results/logs/`
- Screenshots of failures are saved in `results/screenshots/`

## Configuration Options

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| HEADLESS | Run browser in headless mode | true |
| SLOW_MO | Slow down operations by specified milliseconds | 0 |
| TARGET_URL | URL of the target website | https://demo.applitools.com/hackathonV2.html |
| CREDENTIALS_FILE | Path to credentials CSV file | data/credentials.csv |
| SELECTORS_FILE | Path to selectors JSON file | data/selectors.json |
| LOG_LEVEL | Logging level (ERROR, WARN, INFO, DEBUG) | INFO |

#### Understanding `TARGET_URL`

The `TARGET_URL` parameter serves several important purposes:

1. **Default Testing Target**: It defines the primary website URL where the automation will perform login/logout operations when no specific website is provided in the credentials.

2. **Fallback URL**: If a credential entry in the CSV doesn't specify its own website URL, the automation will use this `TARGET_URL` as a fallback.

3. **Credential-Specific Override**: Individual credentials in the CSV file can override this setting by including their own website URL in the `website` column.

4. **Multiple Website Testing**: This design allows testing login flows across multiple websites by specifying different URLs in the credentials CSV while maintaining a default for simpler configurations.

#### Understanding Selectors Configuration

The automation tool uses CSS selectors to interact with web elements. There are two ways to configure selectors:

1. **Using a JSON File** (recommended): Create or edit `data/selectors.json` with selectors for each website domain.

2. **Default Fallback**: If no selectors are found for a specific domain, the tool uses the "default" selectors that work with common login forms.

3. **Domain-Based Selection**: The tool automatically selects the appropriate selectors based on the website domain being tested.

## Adding Support for New Websites

### Option 1: Using the JSON Configuration File (Recommended)

1. Add new selectors to the `data/selectors.json` file:

   ```json
   {
     "example.com": {
       "login": {
         "usernameField": "#username",
         "passwordField": "#password",
         "submitButton": "#login-button"
       },
       "dashboard": {
         "userMenu": ".user-dropdown",
         "validationElement": ".welcome-message",
         "logoutButton": "#logout-button"
       }
     }
   }
   ```

2. Update the credentials in `data/credentials.csv` to include the new website:

   ```csv
   username,password,website,retryOnFailure
   admin@example.com,securepass,https://example.com/login,true
   ```

### Option 2: Modifying the Source Code

You can also directly add selectors to the `config/selectors.js` file if you prefer:

```javascript
"example.com": {
  login: {
    usernameField: "#username",
    passwordField: "#password",
    submitButton: "#login-button"
  },
  dashboard: {
    userMenu: ".user-dropdown",
    validationElement: ".welcome-message",
    logoutButton: "#logout-button"
  }
}
```

## Assumptions Made

1. The target website has a standard login form with username/password fields and a submit button
2. Successful login can be validated by checking for the presence of a specific element on the dashboard
3. The logout button is directly available or accessible through a user menu
4. The test accounts have sufficient permissions to access the dashboard after login

## Troubleshooting

### Common Issues

1. **Browser not launching:**
   - Check if Playwright browser dependencies are installed
   - For Docker: ensure the container has sufficient resources

2. **Login fails:**
   - Verify credentials are correct
   - Check if selectors in `config/selectors.js` match the website's HTML structure

3. **Validation fails after login:**
   - Update the validation element selector in `config/selectors.js`
   - Increase timeouts in `config/settings.js` if the page loads slowly

4. **Logout fails:**
   - Check if the logout button selector is correct
   - If the logout button is in a dropdown menu, add the menu selector to `dashboard.userMenu`