import type { RouteRecordRaw } from 'vue-router';

import TheStartPage from '../components/the-start-page.vue';
import { StartPageRouteName } from '../namespace';

const startPageRoutes: RouteRecordRaw[] = [
	{
		path: '/start-page',
		name: StartPageRouteName,
		component: TheStartPage,
	},
];

export default startPageRoutes;
