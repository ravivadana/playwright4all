import commonData from './common-data.json';
import { unlink } from 'fs/promises';
const path = require('path');
const fs = require('fs').promises;
module.exports = async () => {
      const data_model_file=`${process.env.ENV}-common-data-model.json`
      const filePath = path.join(__dirname, '..', 'models', data_model_file);
      const fileExists = await fs
        .access(filePath)
        .then(() => true)
        .catch(() => false);
      if (fileExists) {
         //await unlink(filePath);
      } 
    commonData.TestEndTime=new Date();
    var startTime = new Date(commonData.TestStartTime); 
    var endTime = new Date(commonData.TestEndTime);
    var difference = endTime.getTime() - startTime.getTime(); // This will give difference in milliseconds
    var resultInMinutes = Math.round(difference / 60000);
    console.log(`Tests completed @ ${Date()}`);
    console.log(`Test Execution completed in ${resultInMinutes} mitutes`);
     if (global.__TEMP_CLEANUP_INTERVAL__) {
      clearInterval(global.__TEMP_CLEANUP_INTERVAL__);
    }
    console.log(`Done`);
};