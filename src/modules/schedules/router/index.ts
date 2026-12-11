import { WfmSections } from '@webitel/ui-sdk/enums';
import type { RouteRecordRaw } from 'vue-router';

const TheSchedules = () => import('../components/the-schedules.vue');
const OpenedSchedule = () => import('../components/opened-schedule.vue');

const schedulesRoutes: RouteRecordRaw[] = [
	{
		path: 'schedules',
		name: WfmSections.Schedules,
		component: TheSchedules,
	},
	{
		path: 'schedules/:id',
		name: `${WfmSections.Schedules}-card`,
		component: OpenedSchedule,
		props: true,
	},
];

export default schedulesRoutes;
