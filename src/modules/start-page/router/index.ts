import type { RouteRecordRaw } from 'vue-router';
import { RouteNames } from '../../../app/router/_internals/RouteNames.enum';
import TheStartPage from '../components/the-start-page.vue';

const startPageRoutes: RouteRecordRaw[] = [
	{
		path: '/start-page',
		name: RouteNames.StartPage,
		component: TheStartPage,
	},
];

export default startPageRoutes;
