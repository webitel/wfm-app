import type { DatalistTableHeader } from '@webitel/ui-datalist';
import { FilterOption } from '@webitel/ui-datalist/filters';
import { SortSymbols } from '@webitel/ui-sdk/src/scripts/sortQueryAdapters';

// [Claude] Figma "Schedules directory" (8689:148834); sort by Name and Status, header filters on
// [Claude] Team and Status (US_05.01, US_05.02).
export const headers: DatalistTableHeader[] = [
	{
		value: 'name',
		locale: 'reusable.name',
		field: 'name',
		show: true,
		sort: SortSymbols.NONE,
		width: '300px',
	},
	{
		value: 'team',
		locale: [
			'objects.team',
			1,
		],
		field: 'team',
		show: true,
		filter: FilterOption.Team,
	},
	{
		value: 'calendar',
		locale: [
			'objects.calendar',
			1,
		],
		field: 'calendar',
		show: true,
	},
	{
		value: 'startDate',
		locale: 'schedules.startDate',
		field: 'start_date_at',
		show: true,
	},
	{
		value: 'endDate',
		locale: 'schedules.endDate',
		field: 'end_date_at',
		show: true,
	},
	{
		value: 'agents',
		locale: [
			'objects.agent.agent',
			2,
		],
		field: 'total_agents',
		show: true,
	},
	{
		value: 'state',
		locale: 'reusable.status',
		field: 'state',
		show: true,
		sort: SortSymbols.NONE,
		filter: FilterOption.WorkingScheduleState,
	},
];
