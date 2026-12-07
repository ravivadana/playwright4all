import { navigate } from './navigation.js';
import modules from '../data/nav-data.json';

const getBaseUrl = (commonData) =>
	commonData?.ENV_DATA?.LA_WEB_BASE_URL ||
	commonData?.ENV_DATA?.BASE_URL ||
	'https://playwright.dev';

const resolveUrl = (baseUrl, url) => {
	if (!url) return undefined;
	return url.startsWith('http') ? url : `${baseUrl.replace(/\/+$/, '')}${url}`;
};

export const AppWebNavigation = async function (page, commonData, isExternalUser) {
	const baseUrl = getBaseUrl(commonData);

	const docsModule = modules.find(m => m.name === 'Docs');
	const gettingStartedGroup = docsModule?.menuitems?.find(g => g.name === 'Getting Started');
	const installationItem = gettingStartedGroup?.menuitems?.find(i => i.name === 'Installation');

	if (installationItem?.url) {
		await navigate(page, resolveUrl(baseUrl, installationItem.url), installationItem, 1);
	}

	if (isExternalUser !== undefined && isExternalUser) {
		return;
	}

	const gettingStartedTargets = [
		'Writing tests',
		'Generating tests',
		'Running and debugging tests',
		'Trace viewer',
		'Setting up CI'
	];

	for (const itemName of gettingStartedTargets) {
		const menuItem = gettingStartedGroup?.menuitems?.find(i => i.name === itemName);
		if (menuItem?.url) {
			await navigate(page, resolveUrl(baseUrl, menuItem.url), menuItem, 1);
		}
	}

	const guidesGroup = docsModule?.menuitems?.find(g => g.name === 'Guides');
	const guidesTargets = [
		'Actions',
		'Assertions',
		'Authentication',
		'Auto-waiting',
		'Best Practices',
		'Locators',
		'Mock APIs',
		'Network',
		'Pages',
		'Page Object Models',
		'UI Mode',
		'Web API testing'
	];

	for (const guideName of guidesTargets) {
		const guideItem = guidesGroup?.menuitems?.find(i => i.name === guideName);
		if (guideItem?.url) {
			await navigate(page, resolveUrl(baseUrl, guideItem.url), guideItem, 1);
		}
	}

	const apiModule = modules.find(m => m.name === 'API');
	if (apiModule?.url) {
		await navigate(page, resolveUrl(baseUrl, apiModule.url), apiModule, 1);
	}

	const classesGroup = apiModule?.menuitems?.find(g => g.name === 'Classes');
	const keyClasses = ['Page', 'Locator', 'Browser', 'BrowserContext', 'APIRequestContext'];

	for (const className of keyClasses) {
		const classItem = classesGroup?.menuitems?.find(i => i.name === className);
		if (classItem?.url) {
			await navigate(page, resolveUrl(baseUrl, classItem.url), classItem, 1);
		}
	}

	const communityModule = modules.find(m => m.name === 'Community');
	if (communityModule?.url) {
		await navigate(page, resolveUrl(baseUrl, communityModule.url), communityModule, 1);
	}

	const githubModule = modules.find(m => m.name === 'GitHub');
	if (githubModule?.url) {
		await navigate(page, resolveUrl(baseUrl, githubModule.url), githubModule, 1);
	}

	const discordModule = modules.find(m => m.name === 'Discord');
	if (discordModule?.url) {
		await navigate(page, resolveUrl(baseUrl, discordModule.url), discordModule, 1);
	}
};