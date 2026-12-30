import type {
	WfmLookupEntity,
	WfmWorkingSchedule,
} from '@webitel/api-services/gen-wire/models';
import { WfmWorkingScheduleState } from '@webitel/api-services/gen-wire/models';
import { delay, HttpResponse, http } from 'msw';
import {
	errorResponse,
	isOneOf,
	matchesSearch,
	PAGE_DELAY,
	paginateItems,
	sortItems,
} from '../utils';
import {
	getAgentShifts,
	getScheduleHolidays,
	scheduleCalendarMock,
} from './agentShiftsMock';
import { getForecastMock, getPlannedMock } from './forecastMock';
import {
	AGENTS_PER_NEW_TEAM,
	getTeamAgents,
	newEtag,
	nextId,
	workingSchedulesMock,
} from './workingSchedulesMock';

// [Claude] URL, params and response of webitel/protos#532 (WorkingSchedulesAPI of api-services calls it):
// [Claude] an assumption until the WFM backend is built.
const baseUrl = `${import.meta.env.VITE_API_URL}/wfm/lookups/working_schedules`;
const agentsUrl = `${import.meta.env.VITE_API_URL}/wfm/agents/working_schedules`;

const { Draft, Active, Archived } = {
	Draft: WfmWorkingScheduleState.WorkingScheduleStateDraft,
	Active: WfmWorkingScheduleState.WorkingScheduleStateActive,
	Archived: WfmWorkingScheduleState.WorkingScheduleStateArchived,
};

// [Claude] Kept in memory: create, edit and delete last until the page reloads.
let schedules = structuredClone(workingSchedulesMock);

const findSchedule = (id: string) => schedules.find((item) => item.id === id);

const notFound = (id: string) =>
	errorResponse(
		404,
		'storage.working_schedule.not_found',
		`Working schedule ${id} not found`,
	);

const versionConflict = () =>
	errorResponse(
		409,
		'storage.working_schedule.version_conflict',
		'The schedule has changed since it was read',
	);

const isNameValid = (name: unknown) =>
	typeof name === 'string' && !!name.trim() && name.length <= 250;

const invalidName = () =>
	errorResponse(
		400,
		'service.working_schedule.name',
		'The name is required, at most 250 characters',
	);

// [Claude] The server answers int64 as a string, whatever the client sent.
const toInt64 = (value: unknown) =>
	value === undefined || value === null ? undefined : String(value);

const isSameLookup = (a?: WfmLookupEntity, b?: WfmLookupEntity) =>
	(a?.id ?? '') === (b?.id ?? '');

/** [Claude] A day in `date.from`–`date.to` of the request, both included. */
const isInPeriod =
	(from: number, to: number) =>
	({ date }: { date?: string }) =>
		Number(date) >= from && Number(date) <= to;

export const workingSchedulesHandlers = [
	http.get(baseUrl, ({ request }) => {
		const query = new URL(request.url).searchParams;
		// [Claude] team_id and state are not in the contract yet: the register filters of US_05.02.
		const found = schedules.filter(
			(item) =>
				matchesSearch(item.name, query.get('q')) &&
				isOneOf(item.team?.id, query.getAll('team_id')) &&
				isOneOf(item.state, query.getAll('state')),
		);
		const { items, next } = paginateItems(sortItems(found, query.get('sort')), {
			page: Number(query.get('page') ?? 1),
			size: Number(query.get('size') ?? 10),
		});
		return HttpResponse.json({
			items: items.map(({ agents: _agents, ...item }) => item),
			next,
		});
	}),

	http.post(baseUrl, async ({ request }) => {
		const { item = {} } = (await request.json()) as {
			item?: WfmWorkingSchedule;
		};
		if (!isNameValid(item.name)) return invalidName();
		const agents = getTeamAgents(item.team, AGENTS_PER_NEW_TEAM);
		const created: WfmWorkingSchedule = {
			...item,
			start_date_at: toInt64(item.start_date_at),
			end_date_at: toInt64(item.end_date_at),
			id: nextId(),
			domain_id: '1',
			// [Claude] A new schedule is always a draft.
			state: Draft,
			agents,
			total_agents: String(agents.length),
			created_at: String(Date.now()),
			etag: newEtag(),
		};
		schedules = [
			created,
			...schedules,
		];
		return HttpResponse.json({
			item: created,
		});
	}),

	http.get(`${baseUrl}/:id`, ({ params }) => {
		const schedule = findSchedule(params.id as string);
		if (!schedule) return notFound(params.id as string);
		return HttpResponse.json({
			item: schedule,
		});
	}),

	http.put(`${baseUrl}/:id`, async ({ params, request }) => {
		const schedule = findSchedule(params.id as string);
		if (!schedule) return notFound(params.id as string);
		const { item = {} } = (await request.json()) as {
			item?: WfmWorkingSchedule;
		};
		if (item.etag !== schedule.etag) return versionConflict();
		if (schedule.state !== Draft) {
			return errorResponse(
				400,
				'service.working_schedule.state',
				'Only a draft schedule can be edited',
			);
		}
		if (!isNameValid(item.name)) return invalidName();
		// [Claude] A new team rebuilds the agents; shifts are not mocked yet.
		const agents = isSameLookup(schedule.team, item.team)
			? schedule.agents
			: getTeamAgents(item.team, AGENTS_PER_NEW_TEAM);
		Object.assign(schedule, {
			name: item.name,
			team: item.team,
			calendar: item.calendar,
			start_date_at: toInt64(item.start_date_at),
			end_date_at: toInt64(item.end_date_at),
			start_time_at: item.start_time_at,
			end_time_at: item.end_time_at,
			extra_skills: item.extra_skills ?? [],
			agents,
			total_agents: String(agents?.length ?? 0),
			updated_at: String(Date.now()),
			etag: newEtag(),
		});
		return HttpResponse.json({
			item: schedule,
		});
	}),

	http.patch(
		`${baseUrl}/:id/block_outside_activity`,
		async ({ params, request }) => {
			const schedule = findSchedule(params.id as string);
			if (!schedule) return notFound(params.id as string);
			const body = (await request.json()) as {
				block_outside_activity?: boolean;
				etag?: string;
			};
			if (body.etag !== schedule.etag) return versionConflict();
			if (schedule.state === Archived) {
				return errorResponse(
					400,
					'storage.working_schedule.archived',
					'An archived schedule cannot be changed',
				);
			}
			Object.assign(schedule, {
				block_outside_activity: !!body.block_outside_activity,
				updated_at: String(Date.now()),
				etag: newEtag(),
			});
			return HttpResponse.json({
				item: schedule,
			});
		},
	),

	http.delete(`${baseUrl}/:id`, ({ params }) => {
		const id = params.id as string;
		const schedule = findSchedule(id);
		if (!schedule) return notFound(id);
		if (schedule.state === Active) {
			return errorResponse(
				400,
				'storage.working_schedule.active',
				'An active schedule cannot be deleted',
			);
		}
		schedules = schedules.filter((item) => item.id !== id);
		return HttpResponse.json({
			id,
		});
	}),

	// [Claude] SearchAgentsWorkingSchedule: the schedule's agents by name with their days in `date.from`–`date.to` (agentShiftsMock).
	http.get(`${agentsUrl}/:id`, async ({ params, request }) => {
		// [Claude] As a real backend: the next page comes a bit later, so scrolling shows the agents appended.
		await delay(PAGE_DELAY);
		const schedule = findSchedule(params.id as string);
		if (!schedule) return notFound(params.id as string);
		const query = new URL(request.url).searchParams;
		const from = Number(query.get('date.from') ?? 0);
		const to = Number(query.get('date.to') ?? Number.MAX_SAFE_INTEGER);
		const found = sortItems(schedule.agents ?? [], 'name').map(
			(agent, index) => ({
				agent,
				schedule: getAgentShifts(schedule, index).filter(isInPeriod(from, to)),
			}),
		);
		const { items, next } = paginateItems(found, {
			page: Number(query.get('page') ?? 1),
			size: Number(query.get('size') ?? 10),
		});
		return HttpResponse.json({
			items,
			next,
			total: String(found.length),
			calendar: scheduleCalendarMock,
			holidays: getScheduleHolidays(schedule).filter(isInPeriod(from, to)),
		});
	}),

	// [Claude] ReadWorkingScheduleForecast: the agents every day and every hour of `date.from`–`date.to` needs (forecastMock).
	http.get(`${baseUrl}/:id/forecast`, ({ params, request }) => {
		if (!findSchedule(params.id as string)) {
			return notFound(params.id as string);
		}
		const query = new URL(request.url).searchParams;
		return HttpResponse.json(
			getForecastMock(
				Number(query.get('date.from')),
				Number(query.get('date.to')),
			),
		);
	}),

	// [Claude] ReadWorkingSchedulePlanned: counted from the same shifts as SearchAgentsWorkingSchedule shows, so the bars match the grid.
	http.get(`${baseUrl}/:id/planned`, ({ params, request }) => {
		const schedule = findSchedule(params.id as string);
		if (!schedule) return notFound(params.id as string);
		const query = new URL(request.url).searchParams;
		const from = Number(query.get('date.from') ?? 0);
		const to = Number(query.get('date.to') ?? Number.MAX_SAFE_INTEGER);
		return HttpResponse.json(
			getPlannedMock(
				sortItems(schedule.agents ?? [], 'name').map((_, index) =>
					getAgentShifts(schedule, index).filter(isInPeriod(from, to)),
				),
			),
		);
	}),
];
