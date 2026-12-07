import { test, expect, request } from '@playwright/test';
import commonData from '../data/common-data.json';
export const dataDeepCompare = async function (arg1, arg2) {
    if (Object.prototype.toString.call(arg1) === Object.prototype.toString.call(arg2)) {
        if (Object.prototype.toString.call(arg1) === '[object Object]' || Object.prototype.toString.call(arg1) === '[object Array]') {
            if (Object.keys(arg1).length !== Object.keys(arg2).length) {
                return false;
            }
            return (Object.keys(arg1).every(function (key) {
                return dataDeepCompare(arg1[key], arg2[key]);
            }));
        }
        return (arg1 === arg2);
    }
    return false;
}
export const getTimeFromDateTime = async function (date) {
    let localDateTimeString = date.toLocaleTimeString([], { year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    let localDateTimeStringParts = localDateTimeString.split(",");
    const time = localDateTimeStringParts[1].trim();
    return time;
}
export const addDays = async function (date, days) {
    date.setDate(date.getDate() + days);
    return date;
}
export const addMinutes = async function (date, minutes) {
    date.setMinutes(date.getMinutes() + minutes);
    return date;
}
export const replaceAllCharecters = async function (search, replace) {
    const data = search.split(replace).join("");
    return data.toString();
}
export const getCompanyFormatedDate = async function (date, formate) {
    let dateString = "";
    const day = date.toLocaleString('default', { day: '2-digit' });
    const month = date.toLocaleString('default', { month: '2-digit' });
    const monthName = date.toLocaleString('default', { month: 'short' });
    const year = date.toLocaleString('default', { year: 'numeric' });
    switch (formate) {
        case "MM/DD/YYYY":
            dateString = `${month}/${day}/${year}`;
            break;
        case "DD/MM/YYYY":
            dateString = `${day}/${month}/${year}`;
            break;
        case "YYYY-MM-DD":
            dateString = `${year}-${month}-${day}`;
            break;
        case "DD.MM.YYYY":
            dateString = `${day}.${month}.${year}`;
            break;
        case "YYYY.MM.DD":
            dateString = `${year}.${month}.${day}`;
            break;
        case "DD MMM YYYY":
            dateString = `${day} ${monthName} ${year}`;
            break;
    }
    return dateString;
}
const getDateFromFormatParts = async function (formatesParts, dateParts) {
    let month = 0;
    let day = 0;
    let year = 0;
    for (var index = 0; index < formatesParts.length; index++) {
        switch (formatesParts[index]) {
            case "MM": month = parseInt(dateParts[index]); break;
            case "DD": day = parseInt(dateParts[index]); break;
            case "YYYY": year = parseInt(dateParts[index]); break;
        }
    }
    return new Date(`${month}/${day}/${year}`);
}
export const getDateFromCompanyFormatedDate = async function (date, formate) {
    let formatesParts = [];
    let dateParts = [];
    if (formate.indexOf("/") > -1) {
        formatesParts = formate.split("/");
        dateParts = date.split("/");
    }
    else if (formate.indexOf("-") > -1) {
        formatesParts = formate.split("-");
        dateParts = date.split("-");

    }
    else if (formate.indexOf(".") > -1) {
        formatesParts = formate.split(".");
        dateParts = date.split(".");
    }
    else if (formate.indexOf(" ") > -1) {
        formatesParts = formate.split(" ");
        dateParts = date.split(" ");
    }
    return getDateFromFormatParts(formatesParts, dateParts)
}

export const getFormatedMoney = async function (format, money) {
    const formatter = new Intl.NumberFormat('en-US');
    return formatter.format(money).toString();
}
const getDayName = async function (dateString) {
    var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var d = new Date(dateString);
    var dayName = days[d.getDay()];
    return dayName;
}
export const getMonthName = async function (dateString) {
    const monthNames = ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];
    const d = new Date(dateString);
    return monthNames[d.getMonth()];
}
export const getDateText = async function (date) {
    const dateString = date.toString();
    const dateName = await getDayName(dateString);
    const monthName = await getMonthName(dateString);
    const dateNumber = date.getDate();
    const yearNumber = date.getFullYear();
    return `${dateName}, ${monthName} ${dateNumber}, ${yearNumber}`;
}
export const checkColumnsInTable = async function (page, table, columns, companyCurrency) {
    for (let index = 0; index < columns.length; index++) {
        const columnName = columns[index].replace("__companyCurrency__", companyCurrency);
        if(table!==undefined &&
            await table.isVisible() && 
            table!=="" && columnName!==""){
            expect(table).toContainText(columnName);
        }
    }
}
export const checkColumnsSumInTable = async function (table, column, cindex, rowOffSet) {
    const rows = await table.locator("tr");
    const totalRows = await rows.all();
    const totalRowsCount = totalRows.length;
    let sum = 0.0;
    let index = 0;
    for (index = rowOffSet; index < totalRowsCount - 1; index++) {
        let value = await totalRows[index].locator("td").nth(cindex + 1).innerText();
        if (!isNaN(value)) {
            sum += parseFloat(value);
        }
        else {
            if (value.indexOf("%") > -1 || value.indexOf(commonData.CompanyCurrencySymbol) > -1) {
                value = value.substring(1, value.length);
                let moneyValue = parseFloat(value.replace(/,/g, ''));
                sum += moneyValue;
            }
            else {
                value = value.substring(0, value.length - 1);
                let moneyValue = parseFloat(value.replace(/,/g, ''));
                sum += moneyValue;
            }
        }
    }
    const actualSumRow = await totalRows[index];
    if (actualSumRow !== undefined && actualSumRow !== null) 
    {
        if (await actualSumRow.isVisible()) {
            const actualSumRowText = await actualSumRow.innerHTML();
            if (!(actualSumRowText.indexOf("-- Not Found --") > -1)) {
                expect(actualSumRow).toContainText(sum.toString());
                // let actualSum = await totalRows[index].locator("td").nth(cindex + 1).innerText();
                // if(isNaN(actualSum)){
                //     if(value.indexOf("%")>-1  || value.indexOf("$")>-1){
                //         actualSum = actualSum.substring(1, actualSum.length);
                //     }
                //     else{
                //         actualSum = actualSum.substring(0, actualSum.length-1);
                //     }
                // }
                // let actualSumValue = parseFloat(actualSum.replace(/,/g, ''));
                // expect(sum).toBeGreaterThanOrEqual(parseFloat(actualSumValue));
            }
        }
    }
}

export const getJsonListFromTable= async function (page, container) {
   var list=[];
   const headerRow=await container.locator("thead tr");
   const columnNames=[];
   if(headerRow!==undefined){
    let headerRowCells=await headerRow.locator("th").all();
    for(const cell of headerRowCells){
        let columnName=await cell.innerText();
        if(columnName!==undefined && columnName!==""){
            columnName=columnName .replace(" ","").replace("/","");
            columnNames.push(columnName);
        }
    }
   }
   const allDataRows=await container.locator("tbody").locator("tr").all();
   for(const row of allDataRows){
     const tds=await row.locator("td").all();
     var item={};
     for(let index=0;index<tds.length;index++){
        const key=columnNames[index];
        const value=await tds[index].innerText();
        item[key]=value;
     }
     list.push(item);
   }
   return list;
}