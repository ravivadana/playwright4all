import commonData from '../data/common-data.json';
import devEnvData from '../../../env/dev-env-data.json';
import localEnvData from '../../../env/dev-env-data.json';
import qaEnvData from '../../../env/qa-env-data.json';
import uatEnvData from '../../../env/uat-env-data.json';
import prodEnvData from '../../../env/prod-env-data.json';
export async function initializeEnvData(env) {
  const AWS = require('aws-sdk');
  const SSM_CLIENT = new AWS.SSM({
    accessKeyId: process.env.AWS_ACCESS_KEY,
    secretAccessKey: process.env.AWS_ACCESS_SECRETE,
    region: process.env.AWS_REGION
  });
  const envPath = `/${process.env.ENV}/test_automation_environmental_variables`;
  const params = {
    Name: envPath,
    WithDecryption: false
  };
  commonData.IsOnline=true;
  try{
  const data = await SSM_CLIENT.getParameter(params).promise();
  commonData.ENV_DATA = JSON.parse(data.Parameter.Value);
  }
  catch(error){
    switch(process.env.ENV){
      case "local":commonData.ENV_DATA=localEnvData;break;
      case "dev":commonData.ENV_DATA = devEnvData;break;
      case "qa":commonData.ENV_DATA = qaEnvData;break;
      case "uat":commonData.ENV_DATA = uatEnvData;break;
      case "prod":commonData.ENV_DATA = prodEnvData;break;
    }
    console.log("environmental variables reading failed from param store.")
  }
}
