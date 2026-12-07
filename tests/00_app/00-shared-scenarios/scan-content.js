

import commonData from '../data/common-data.json';
import {getResponse} from '../00-shared-scenarios/api-connect.js';
import fs from "node:fs/promises";
import path from "node:path";
import { expect, chromium } from '@playwright/test';
const axios = require('axios');
const buildList=async function(container,jsfile,currentPageUrl){
 //referencing scripts
 const scripts=await container.locator("script").all();
    for (let script of scripts) {
        if (script !== undefined && script !== null) {
            const src = await script.getAttribute("src");
            if (src !== undefined &&
                src !== null && src.indexOf(jsfile) > -1) {
                var existed = commonData.jsContentPages.find(link => link.currentPageUrl === currentPageUrl);
                if (existed === null || existed===undefined) {
                    commonData.jsContentPages.push({
                        page: currentPageUrl,
                        link: src
                    });
                }
            }
        }
    }
}
export const scanJsFiles=async function(page,jsfile){
    let currentPageUrl = await page.url();
    await buildList(page, jsfile,currentPageUrl);
    var iframes = await page.frames();
    for (const iframe of iframes) {
        await buildList(iframe, jsfile,currentPageUrl);
    }

    const js_pages = path.join(__dirname, '..','..','..', 'test-results', "js_pages.json");
    await fs.writeFile(js_pages, JSON.stringify(commonData.jsContentPages));
}
export const scanPaymentsPages=async function(page){
    const html = await page.locator("body").textContent();
    let currentPageUrl=await page.url();
    currentPageUrl=currentPageUrl.split("?")[0];
    const specialChars = /DOMPurify.sanitize/;
    if(specialChars.test(html)){
        console.log(`page url :${currentPageUrl} containes "showPaymentForm"`);
        commonData.paymentsPages.push(currentPageUrl);
    }
    
    const payments_pages = path.join(__dirname, '..','..','..', 'test-results', "payments_pages.json");
    await fs.writeFile(payments_pages, JSON.stringify(commonData.paymentsPages));
}
export const scanData = async function (page) {
    let currentPageUrl=await page.url();
    currentPageUrl=currentPageUrl.split("?")[0];
    const html = await page.locator("body").textContent();
    const specialChars = /[accUpdateQuick.js]/;
    if(specialChars.test(html)){
        console.log(`page url :${currentPageUrl} containes "~"`);
    }
    //referencing scripts
    const scripts=await page.locator("script").all();
    let resourceUrlList=[];
    for(let script of scripts){
        const src=await script.getAttribute("src");
        if(src!==undefined &&
           src!==null){
            resourceUrlList.push({
                page:currentPageUrl,
                link:src
            });
        }
    }
    //referencing scripts
    const styleslinks=await page.locator("link").all();
    for(let link of styleslinks){
        if(await link.getAttribute("rel")==="stylesheet"){
            const href=await link.getAttribute("href");
            if(href!==undefined &&
                href!==null){
                resourceUrlList.push({
                    page:currentPageUrl,
                    link:href
                });
            }
        }
    }

    //full urls
    let tildLinks=[];
    for(let reslink of resourceUrlList){
        if(reslink.link.indexOf("..")>-1){
            reslink.link=reslink.link.replace("..",commonData.ENV_DATA.LA_WEB_BASE_URL);
        }
        else if(reslink.link.indexOf("http")===-1){
            reslink.link=`${commonData.ENV_DATA.LA_WEB_BASE_URL}/${reslink.link}`
        }
        if(reslink.link.indexOf("~")>-1){
            tildLinks.push(reslink);
            const dt=commonData.tildLinks.find(d=>d.link==reslink.link && d.page==reslink.page);
            if(dt===undefined){
                commonData.tildLinks.push(reslink);
            }
        }
        await axios.get(
            reslink.link
        ).then(response => {
            if(response.status===200){
                const responseString = response.data;
                if(responseString.indexOf("~")>-1){
                    commonData.allLinks.push(reslink.link);
                }
            }
        }).catch(error => {
            //console.error(error);
        });

    }
    const filePath = path.join(__dirname, '..','..','..', 'test-results', "tildlinks.json");
    const allLinks = path.join(__dirname, '..','..','..', 'test-results', "alllinks.json");
    await fs.writeFile(filePath, JSON.stringify(commonData.tildLinks));
    await fs.writeFile(allLinks, JSON.stringify(commonData.allLinks));
}

export const getAllFrames = async function (mainpage, frame) {
    for (const child of frame.childFrames()) {
        const childUrl = child.url();
        if (childUrl !== "about:blank" && childUrl!=="") {
            const iframe = {
                "mainpage": mainpage.url(),
                "page": frame.url(),
                "iframe": childUrl
            };
            commonData.iframecontentPages.push(iframe);
        }
        const iframe_pages = path.join(__dirname, '../..', '..', 'test-scan-results', "iframe_pages.json");
        if (commonData.iframecontentPages.length === 0) {
            commonData.iframecontentPages = JSON.parse(await fs.readFile(iframe_pages, 'utf8'));
        }
        await fs.writeFile(iframe_pages, JSON.stringify(commonData.iframecontentPages));
        getAllFrames(mainpage, child);
    }
}