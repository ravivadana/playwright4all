# README #

This README would normally document whatever steps are necessary to get your application up and running.

### What is this repository for? ###

* Quick summary
* This repo is startup project to setup any public facing website, regression testing like navigation all pages of website. only thing need to update base url in env file and data/nav-data.json.
* data/nav-data.json can generate on any AI clients like gemini,chatgpt or clause by providing url and better prompt. 
* Version
* [Learn Markdown](https://bitbucket.org/tutorials/markdowndemo)

### How do I get set up? ###

* Summary of set up
   "devDependencies": {
    "@playwright/test": "^1.40.1",
    "@types/node": "^20.10.8",
    "dotenv": "^16.5.0"
  },
  "dependencies": {
    "aws-sdk": "^2.1672.0",
    "axios": "^1.7.5",
    "faker": "^5.5.3",
    "moment": "^2.30.1"
  }
* Configuration
* Dependencies
* Database configuration
* How to run tests
* Deployment instructions

### Contribution guidelines ###

* Writing tests
* Code review
* Other guidelines

### Who do I talk to? ###

* Repo owner or admin
* Other community or team contact

### Run Command to setup environment like LOCAL,QA,RC or Production in Command(or Terminal), before running test scrips
*for DEV          > $env:ENV="dev"; npx playwright test  --project='chromium' --headed
*for QA             > $env:ENV="qa"; npx playwright test  --project='chromium' --headed
*for RC             > $env:ENV="rc"; npx playwright test  --project='chromium' --headed
*for Production     > $env:ENV="prod"; npx playwright test  --project='chromium' --headed

## To configure AWS Resource Parameter Store Access, update access key and secrete in env/.env.dev for developement and env/.env.prod files


## Run the test scripts
> $env:ENV="local";npx playwright test  --project='chromium' --headed --max-failures=1
> $env:ENV="dev"; npx playwright test  --project='chromium' --headed

## Run the test scripts of specific folder
> $env:ENV="dev"; npx playwright test './tests/00LA-Web/07-Reservations'  --project='chromium' 

## Batch running to avoid load and clean
>$env:ENV="dev"; 
  $env:ENV="local";npx playwright test './tests/00-LA-Web/01-Authentication'  --project='chromium' --headed; 


  >  $env:ENV="local";npx playwright test   --project='chromium' --headed; 
