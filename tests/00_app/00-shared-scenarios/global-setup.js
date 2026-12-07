import commonData from './common-data.json';
const { cleanTemp, cleanPlaywrightTemp } = require("./00-LA-Web/00-shared-scenarios/temp-cleanup.js");
import { initializeEnvData } from './env-data.js';
const { exec } = require('child_process');

function execAsync(command) {
  return new Promise((resolve, reject) => {
    exec(command, { windowsHide: true }, (error, stdout, stderr) => {
      if (error) reject(stderr || error);
      else resolve(stdout);
    });
  });
}
async function ensureServiceRunning(serviceName) {
  const statusCmd = `powershell -Command "(Get-Service -Name '${serviceName}').Status"`;
  const startCmd = `powershell -Command "Start-Service -Name '${serviceName}'"`;

  const status = (await execAsync(statusCmd)).trim();

  if (status === "Running") {
    console.log(`✔ ${serviceName} already running`);
    return;
  }

  console.log(`▶ Starting ${serviceName}...`);
  await execAsync(startCmd);

  // wait until running
  for (let i = 0; i < 10; i++) {
    const newStatus = (await execAsync(statusCmd)).trim();
    if (newStatus === "Running") {
      console.log(`✔ ${serviceName} started`);
      return;
    }
    await new Promise(r => setTimeout(r, 1000));
  }

  throw new Error(`❌ ${serviceName} failed to start`);
}
module.exports = async () => {
  commonData.TestStartTime = new Date();
  console.log(`Tests started @ ${Date()}`);
  await initializeEnvData(process.env.ENV, true);
  if (process.env.ENV === "dev" || process.env.ENV === "local") {
    const redisFilePath = 'D:\\Ravi\\Softwares\\Redis-x64-3.0.504\\redis-server.exe';
    exec(`"${redisFilePath}"`, (error, stdout, stderr) => {
      if (error) {
        console.error(`Error opening .exe file: ${error}`);
        return;
      }
      console.log(`Output: ${stdout}`);
    });
    await ensureServiceRunning('LA Task Manager Service')
  }
  // await cleanPlaywrightTemp()
  // await cleanTemp(); // initial cleanup
  // global.__TEMP_CLEANUP_INTERVAL__ = setInterval(
  //   cleanTemp,
  //   60 * 1000 // 1 minute
  // );
};