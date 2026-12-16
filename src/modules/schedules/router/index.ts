import { WfmSections } from '@webitel/ui-sdk/enums';
import type { RouteRecordRaw } from 'vue-router';

const TheSchedules = () => import('../components/the-schedules.vue');
const OpenedSchedule = () => import('../components/opened-schedule.vue');

const schedulesRoutes: RouteRecordRaw[] = [
	{
		path: 'schedules',
		component: TheSchedules,
		children: [
			{
				path: '',
				name: WfmSections.Schedules,
			},
			{
				path: ':id(new)',
				name: `${WfmSections.Schedules}-new`,
			},
			{
				path: ':id/edit',
				name: `${WfmSections.Schedules}-edit`,
			},
		],
	},
	{
		path: 'schedules/:id',
		name: `${WfmSections.Schedules}-card`,
		component: OpenedSchedule,
		props: true,
	},
];

export default schedulesRoutes;
