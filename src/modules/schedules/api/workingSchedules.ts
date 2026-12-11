import { getDefaultGetParams } from '@webitel/api-services/api/defaults';
import {
	applyTransform,
	camelToSnake,
	merge,
	notify,
	sanitizeToWire,
	snakeToCamel,
	starToSearch,
} from '@webitel/api-services/api/transformers';
import type { WfmWorkingSchedule } from '@webitel/api-services/gen/models';
import { getWorkingScheduleService } from '@webitel/api-services/gen-wire';
import type {
	SchedulerDate,
	SchedulerPeriod,
} from '@webitel/ui-sdk/modules/Scheduler';

/**
 * [Claude] WorkingScheduleService of webitel/protos#532 in the apiModule shape of ui-datalist.
 * Lives here, not in api-services, while the backend is a mock; move it there with the backend.
 */

type ListParams = {
	search?: string;
	team?: string[];
	workingScheduleState?: string[];
	page?: number;
	size?: number;
	sort?: string;
};

// [Claude] team_id and state are not in SearchWorkingScheduleRequest yet: the register filters
// [Claude] of US_05.02 need them from the backend. `fields` is not sent: its list lacks calendar
// [Claude] and total_agents, so the default (every field) is the only way to get the columns.
const LIST_PARAMS = [
	'q',
	'page',
	'size',
	'sort',
	'team_id',
	'state',
];

// [Claude] What the client sets; state, agents and the audit fields are the server's.
const ITEM_FIELDS = [
	'name',
	'team',
	'calendar',
	'start_date_at',
	'end_date_at',
	'start_time_at',
	'end_time_at',
	'extra_skills',
	'block_outside_activity',
	'etag',
];

// [Claude] URL and params of webitel/protos#532: an assumption until the WFM backend is built.
// [Claude] The generated service calls it; the dev mock handlers answer on it.
export const WorkingSchedulesUrl = '/wfm/lookups/working_schedules';

const getService = () => getWorkingScheduleService();

const itemResponseHandler = (response: {
	item?: WfmWorkingSchedule;
}): WfmWorkingSchedule => ({
	...response.item,
});

const toWireItem = (item: WfmWorkingSchedule) =>
	applyTransform(item, [
		sanitizeToWire(ITEM_FIELDS),
		camelToSnake(),
	]);

const throwNotified = (err: unknown): never => {
	throw applyTransform(err, [
		notify,
	]);
};

const getList = async (params: ListParams) => {
	const requestParams = applyTransform(params, [
		merge(getDefaultGetParams()),
		starToSearch('search'),
		(value: ListParams) => ({
			...value,
			q: value.search,
			team_id: value.team,
			state: value.workingScheduleState,
		}),
		sanitizeToWire(LIST_PARAMS),
	]);
	try {
		const response =
			await getService().workingScheduleServiceSearchWorkingSchedule(
				requestParams,
			);
		const { items = [], next = false } = applyTransform(response.data, [
			snakeToCamel(),
		]);
		return {
			items: items as WfmWorkingSchedule[],
			next,
		};
	} catch (err) {
		return throwNotified(err);
	}
};

const get = async ({ itemId }: { itemId: string }) => {
	try {
		const response =
			await getService().workingScheduleServiceReadWorkingSchedule(itemId);
		return applyTransform(response.data, [
			snakeToCamel(),
			itemResponseHandler,
		]);
	} catch (err) {
		return throwNotified(err);
	}
};

const add = async ({ itemInstance }: { itemInstance: WfmWorkingSchedule }) => {
	try {
		const response =
			await getService().workingScheduleServiceCreateWorkingSchedule({
				item: toWireItem(itemInstance),
			});
		return applyTransform(response.data, [
			snakeToCamel(),
			itemResponseHandler,
		]);
	} catch (err) {
		return throwNotified(err);
	}
};

/** [Claude] The header of a draft; the server ignores blockOutsideActivity here. */
const update = async ({
	itemInstance,
	itemId,
}: {
	itemInstance: WfmWorkingSchedule;
	itemId: string;
}) => {
	try {
		const response =
			await getService().workingScheduleServiceUpdateWorkingSchedule(itemId, {
				item: toWireItem(itemInstance),
			});
		return applyTransform(response.data, [
			snakeToCamel(),
			itemResponseHandler,
		]);
	} catch (err) {
		return throwNotified(err);
	}
};

const updateBlockOutsideActivity = async ({
	itemId,
	blockOutsideActivity,
	etag,
}: {
	itemId: string;
	blockOutsideActivity: boolean;
	etag: string;
}) => {
	try {
		const response =
			await getService().workingScheduleServiceUpdateWorkingScheduleBlockOutsideActivity(
				itemId,
				{
					block_outside_activity: blockOutsideActivity,
					etag,
				},
			);
		return applyTransform(response.data, [
			snakeToCamel(),
			itemResponseHandler,
		]);
	} catch (err) {
		return throwNotified(err);
	}
};

const deleteItem = async ({ id }: { id: string }) => {
	try {
		const response =
			await getService().workingScheduleServiceDeleteWorkingSchedule(id);
		return response.data;
	} catch (err) {
		return throwNotified(err);
	}
};

type PeriodParams = {
	itemId: string;
	/** [Claude] The first and the last day, both included. */
	period: SchedulerPeriod;
};

// [Claude] A date of the WFM API is 00:00 UTC of the day, epoch milliseconds: UTC on purpose, the local zone would shift the day.
const fromSchedulerDate = (date: SchedulerDate): number =>
	Date.parse(`${date}T00:00:00Z`);

const toPeriodParams = ({ period }: PeriodParams) => ({
	'date.from': String(fromSchedulerDate(period.from)),
	'date.to': String(fromSchedulerDate(period.to)),
});

/** [Claude] Agents each hour of the period needs (Forecast row, grey bars). */
const getForecast = async (params: PeriodParams) => {
	try {
		const response =
			await getService().workingScheduleServiceReadWorkingScheduleForecast(
				params.itemId,
				toPeriodParams(params),
			);
		const { items = [] } = applyTransform(response.data, [
			snakeToCamel(),
		]);
		return items;
	} catch (err) {
		return throwNotified(err);
	}
};

/** [Claude] Agents on a shift per 15 minutes and per day of the period (Forecast row, coloured bars). */
const getPlanned = async (params: PeriodParams) => {
	try {
		const response =
			await getService().workingScheduleServiceReadWorkingSchedulePlanned(
				params.itemId,
				toPeriodParams(params),
			);
		const { slots = [], days = [] } = applyTransform(response.data, [
			snakeToCamel(),
		]);
		return {
			slots,
			days,
		};
	} catch (err) {
		return throwNotified(err);
	}
};

export const WorkingSchedulesAPI = {
	getForecast,
	getPlanned,
	getList,
	get,
	add,
	update,
	updateBlockOutsideActivity,
	delete: deleteItem,
};
