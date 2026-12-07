const { readFileSync } = require('fs');
const { resolve } = require('path');

const VALID_ENVS = ['dev', 'qa', 'uat', 'prod'];

function loadQAEnv() {
  const ENV = process.env.TEST_ENV || 'qa';

  if (!VALID_ENVS.includes(ENV)) {
    throw new Error(
      `Invalid TEST_ENV: "${ENV}". Must be one of: ${VALID_ENVS.join(', ')}`
    );
  }

  const configPath = resolve(__dirname, `./${ENV}-env-data.json`);

  try {
    const config = JSON.parse(readFileSync(configPath, 'utf-8'));
    console.log(`\n🌍 Running tests on: [${ENV.toUpperCase()}] → ${config.BASE_URL}\n`);
    return { ...config, ENV };
  } catch (err) {
    throw new Error(`Failed to load config for env "${ENV}": ${err.message}`);
  }
}

module.exports = { loadQAEnv };