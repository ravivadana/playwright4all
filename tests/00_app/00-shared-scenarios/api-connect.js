
import {commonData} from '../data/common-data.json';
const axiosres = require('axios');
const getAccessToken = async function (request) {
    let apiUrl = commonData.ENV_DATA.API_BASE_URL;
    const response = await request.post(`${apiUrl}/V0/oauth2/token`, {
        data: {
            "grant_type": "password",
            "client_id": "la_operator_web",
            "client_secret": commonData.ENV_DATA.CLIENT_SECRET,
            "Company_alias": commonData.ENV_DATA.CompanyID,
            "username": commonData.ENV_DATA.UserId,
            "password": commonData.ENV_DATA.Password
        }
    });
    const accessTokenData = await response.json();
    return accessTokenData.access_token;
}


export const getSecondaryTestData = async function (request, ip) {
    let apiUrl =
        `${commonData.ENV_DATA.API_BASE_URL}/V1/companies/${commonData.ENV_DATA.CompanyID}/tests/testdata?input=${ip}`;
    if (commonData.API_ACCESS_TOKEN2 === '') {
        commonData.API_ACCESS_TOKEN2 = await getAccessToken(request);
    }

    let response = await request.get(apiUrl,
        {
            headers: {
                'Accept': 'application/json',
                'Authorization': `Bearer ${commonData.API_ACCESS_TOKEN2}`,
            }
        }
    )
    return await response.json();
}


export const getTestData = async function (request, ip) {
    let apiUrl = `${commonData.ENV_DATA.API_BASE_URL}/V1/companies/${commonData.ENV_DATA.CompanyID}/tests/testdata?input=${ip}`;
    if (commonData.API_ACCESS_TOKEN === '') {
        commonData.API_ACCESS_TOKEN = await getAccessToken(request);
    }
    let response = await request.get(apiUrl,
        {
            headers: {
                'Accept': 'application/json',
                'Authorization': `Bearer ${commonData.API_ACCESS_TOKEN}`,
            }
        }
    )
    return await response.json();
}
export const getPublicIP = async function (request) {
    const ipFyUrl = process.env.IPIFY_API_URL;
    let response = await request.get(ipFyUrl,
        {
            headers: {
                'Accept': 'application/text'
            }
        }
    )
    return await response.json();
}

const getAxiosAccessToken = async function (axios) {
    let apiUrl = commonData.ENV_DATA.API_BASE_URL;
    let accessToken = "";
    const json_data = {
        "grant_type": "password",
        "client_id": "la_operator_web",
        "client_secret": commonData.ENV_DATA.CLIENT_SECRET,
        "Company_alias": commonData.ENV_DATA.CompanyID,
        "username": commonData.ENV_DATA.UserId,
        "password": commonData.ENV_DATA.Password
    }
    const headers = {
        'Accept': 'application/json'
    };
    await axios.post(
        `${apiUrl}/V0/oauth2/token`,
        json_data,
        { headers: headers }
    ).then(response => {
        accessToken = response.data.access_token;
    }).catch(error => {
        console.error(error);
    });
    return accessToken;
}

export const postMailMessage = async function (axios, messageData) {
    let apiUrl = `${commonData.ENV_DATA.API_BASE_URL}/V1/companies/${commonData.ENV_DATA.CompanyID}/email_schedules`;
    if (commonData.API_ACCESS_TOKEN === '') {
        commonData.API_ACCESS_TOKEN = await getAxiosAccessToken(axios);
    }
    const headers = {
        'Accept': 'application/json',
        'Authorization': `Bearer ${commonData.API_ACCESS_TOKEN}`,
    };
    await axios.post(
        apiUrl,
        messageData,
        { headers: headers }
    ).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error(error);
    });
}

export const getResponse= async function (url) {
    await axiosres.get(
        url
    ).then(response => {
        console.log(response.data);
    }).catch(error => {
        console.error(error);
    });
}