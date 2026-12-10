import type {
	WfmLookupEntity,
	WfmWorkingSchedule,
} from '@webitel/api-services/gen-wire/models';
import { WfmWorkingScheduleState } from '@webitel/api-services/gen-wire/models';

import { MockHttpError, type MockRoute } from './mockAdapter';

/**
 * [Claude] WorkingScheduleService of webitel/protos#532, the calls of US_05.01–US_05.04: search,
 * create, read, update, block outside activity, delete. Kept in localStorage, so it survives a
 * reload; remove the key to start from the seed again.
 */

const STORAGE_KEY = 'wfm-mock-working-schedules';
const BASE_PATH = '/wfm/lookups/working_schedules';

const teams = {
	support: {
		id: '101',
		name: 'Support Inbound',
	},
	salesVip: {
		id: '102',
		name: 'Sales VIP',
	},
	night: {
		id: '103',
		name: 'Night Shift L1',
	},
	billing: {
		id: '104',
		name: 'Billing & Claims',
	},
	retention: {
		id: '105',
		name: 'Retention EU',
	},
} satisfies Record<string, WfmLookupEntity>;

const calendars = {
	kyiv: {
		id: '201',
		name: 'Kyiv Working Days',
	},
	eu: {
		id: '202',
		name: 'EU 24/7 Calendar',
	},
	night: {
		id: '203',
		name: 'Night 24/7',
	},
	warsaw: {
		id: '204',
		name: 'Warsaw Calendar',
	},
} satisfies Record<string, WfmLookupEntity>;

const skills = {
	english: {
		id: '301',
		name: 'English 1',
	},
	technical: {
		id: '302',
		name: 'Technical 1',
	},
} satisfies Record<string, WfmLookupEntity>;

const MINUTES_IN_HOUR = 60;

/** [Claude] A date of the contract: 00:00 UTC of the day, epoch milliseconds, as a string. */
const day = (isoDate: string) => String(Date.parse(`${isoDate}T00:00:00Z`));
const hour = (value: number) => String(value * MINUTES_IN_HOUR);

const AGENT_NAMES = [
	'Olena Kovalenko',
	'Andrii Shevchenko',
	'Iryna Bondarenko',
	'Taras Melnyk',
	'Natalia Tkachenko',
	'Oleh Kravchenko',
	'Yulia Moroz',
	'Dmytro Lysenko',
	'Kateryna Rudenko',
	'Serhii Savchenko',
];

/** [Claude] The agents of a team; the mock has no teams, so every team gets made-up ones. */
const getTeamAgents = (team: WfmLookupEntity | undefined, count: number) =>
	Array.from(
		{
			length: count,
		},
		(_, index) => ({
			id: `${team?.id ?? 0}${String(index + 1).padStart(3, '0')}`,
			name: `${AGENT_NAMES[index % AGENT_NAMES.length]} ${index + 1}`,
		}),
	);

const AGENTS_PER_NEW_TEAM = 12;

let lastId = 0;
const nextId = () => String(++lastId);
const newEtag = () => Math.random().toString(36).slice(2, 10);

const seedSchedule = ({
	name,
	team,
	calendar,
	from,
	to,
	agentsCount,
	state,
	timeline,
	extraSkills = [],
}: {
	name: string;
	team: WfmLookupEntity;
	calendar: WfmLookupEntity;
	from: string;
	to: string;
	agentsCount: number;
	state: WfmWorkingScheduleState;
	timeline?: [
		number,
		number,
	];
	extraSkills?: WfmLookupEntity[];
}): WfmWorkingSchedule => {
	const agents = getTeamAgents(team, agentsCount);
	return {
		id: nextId(),
		domain_id: '1',
		name,
		state,
		team,
		calendar,
		start_date_at: day(from),
		end_date_at: day(to),
		start_time_at: timeline ? hour(timeline[0]) : undefined,
		end_time_at: timeline ? hour(timeline[1]) : undefined,
		extra_skills: extraSkills,
		block_outside_activity: false,
		agents,
		total_agents: String(agents.length),
		created_at: day(from),
		etag: newEtag(),
	};
};

const { Draft, Active, Archived } = {
	Draft: WfmWorkingScheduleState.WorkingScheduleStateDraft,
	Active: WfmWorkingScheduleState.WorkingScheduleStateActive,
	Archived: WfmWorkingScheduleState.WorkingScheduleStateArchived,
};

// [Claude] The rows of Figma "Schedules directory" (8689:148834) and a few more, to have two pages.
const seed = (): WfmWorkingSchedule[] => [
	seedSchedule({
		name: 'October 2026 — Support',
		team: teams.support,
		calendar: calendars.kyiv,
		from: '2026-10-01',
		to: '2026-10-31',
		agentsCount: 42,
		state: Active,
		timeline: [
			9,
			21,
		],
		extraSkills: [
			skills.english,
		],
	}),
	seedSchedule({
		name: 'October 2026 — Sales VIP',
		team: teams.salesVip,
		calendar: calendars.eu,
		from: '2026-10-01',
		to: '2026-10-31',
		agentsCount: 18,
		state: Active,
	}),
	seedSchedule({
		name: 'November 2026 — Support',
		team: teams.support,
		calendar: calendars.kyiv,
		from: '2026-11-01',
		to: '2026-11-30',
		agentsCount: 44,
		state: Draft,
		timeline: [
			9,
			21,
		],
		extraSkills: [
			skills.english,
			skills.technical,
		],
	}),
	seedSchedule({
		name: 'November 2026 — Sales VIP',
		team: teams.salesVip,
		calendar: calendars.eu,
		from: '2026-11-01',
		to: '2026-11-30',
		agentsCount: 18,
		state: Draft,
	}),
	seedSchedule({
		name: 'November 2026 — Night',
		team: teams.night,
		calendar: calendars.night,
		from: '2026-11-01',
		to: '2026-11-30',
		agentsCount: 12,
		state: Draft,
		timeline: [
			21,
			9,
		],
	}),
	seedSchedule({
		name: 'October 2026 — Billing',
		team: teams.billing,
		calendar: calendars.kyiv,
		from: '2026-10-01',
		to: '2026-10-31',
		agentsCount: 26,
		state: Active,
	}),
	seedSchedule({
		name: 'October 2026 — Retention',
		team: teams.retention,
		calendar: calendars.warsaw,
		from: '2026-10-01',
		to: '2026-10-31',
		agentsCount: 15,
		state: Active,
	}),
	seedSchedule({
		name: 'September 2026 — Support',
		team: teams.support,
		calendar: calendars.kyiv,
		from: '2026-09-01',
		to: '2026-09-30',
		agentsCount: 40,
		state: Archived,
	}),
	seedSchedule({
		name: 'September 2026 — Sales',
		team: teams.salesVip,
		calendar: calendars.eu,
		from: '2026-09-01',
		to: '2026-09-30',
		agentsCount: 16,
		state: Archived,
	}),
	seedSchedule({
		name: 'August 2026 — Support',
		team: teams.support,
		calendar: calendars.kyiv,
		from: '2026-08-01',
		to: '2026-08-31',
		agentsCount: 39,
		state: Archived,
	}),
	seedSchedule({
		name: 'December 2026 — Support',
		team: teams.support,
		calendar: calendars.kyiv,
		from: '2026-12-01',
		to: '2026-12-31',
		agentsCount: 45,
		state: Draft,
		timeline: [
			9,
			21,
		],
	}),
	seedSchedule({
		name: 'December 2026 — Billing',
		team: teams.billing,
		calendar: calendars.kyiv,
		from: '2026-12-01',
		to: '2026-12-31',
		agentsCount: 27,
		state: Draft,
	}),
	seedSchedule({
		name: 'December 2026 — Retention',
		team: teams.retention,
		calendar: calendars.warsaw,
		from: '2026-12-01',
		to: '2026-12-31',
		agentsCount: 0,
		state: Draft,
	}),
];

/* [Claude] ------------------------------------------------------------- Storage */

const load = (): WfmWorkingSchedule[] => {
	const stored = localStorage.getItem(STORAGE_KEY);
	const items: WfmWorkingSchedule[] = stored ? JSON.parse(stored) : seed();
	lastId = Math.max(0, ...items.map((item) => Number(item.id)));
	return items;
};

// [Claude] Read on the first request, so importing the mock touches no storage.
let stored: WfmWorkingSchedule[] | undefined;
const getSchedules = () => {
	stored ??= load();
	return stored;
};
const setSchedules = (items: WfmWorkingSchedule[]) => {
	stored = items;
};

const save = () =>
	localStorage.setItem(STORAGE_KEY, JSON.stringify(getSchedules()));

const findSchedule = (id: string) => {
	const schedule = getSchedules().find((item) => item.id === id);
	if (!schedule) {
		throw new MockHttpError(
			404,
			'storage.working_schedule.not_found',
			`Working schedule ${id} not found`,
		);
	}
	return schedule;
};

const checkEtag = (schedule: WfmWorkingSchedule, etag: unknown) => {
	if (etag !== schedule.etag) {
		throw new MockHttpError(
			409,
			'storage.working_schedule.version_conflict',
			'The schedule has changed since it was read',
		);
	}
};

const checkName = (name: unknown) => {
	if (typeof name !== 'string' || !name.trim() || name.length > 250) {
		throw new MockHttpError(
			400,
			'service.working_schedule.name',
			'The name is required, at most 250 characters',
		);
	}
};

/* [Claude] -------------------------------------------------------------- Search */

const STATE_SORT_ORDER: WfmWorkingScheduleState[] = [
	Active,
	WfmWorkingScheduleState.WorkingScheduleStatePending,
	Draft,
	Archived,
];

const toList = (value: unknown) =>
	(Array.isArray(value)
		? value
		: [
				value,
			]
	).filter((item) => item !== undefined && item !== null && item !== '');

/** [Claude] `q` with `*` as any characters, as the Webitel search does. */
const matchesQuery = (name = '', q?: unknown) => {
	if (typeof q !== 'string' || !q) return true;
	const pattern = q
		.split('*')
		.map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
		.join('.*');
	return new RegExp(`^${pattern}`, 'i').test(name);
};

const compareBy = (sort: unknown) => {
	if (typeof sort !== 'string' || !sort) return () => 0;
	const direction = sort.startsWith('-') ? -1 : 1;
	const field = sort.replace(/^[+-]/, '');
	return (a: WfmWorkingSchedule, b: WfmWorkingSchedule) => {
		if (field === 'state') {
			return (
				direction *
				(STATE_SORT_ORDER.indexOf(a.state ?? Draft) -
					STATE_SORT_ORDER.indexOf(b.state ?? Draft))
			);
		}
		return direction * (a.name ?? '').localeCompare(b.name ?? '');
	};
};

const searchWorkingSchedule = ({
	params,
}: {
	params: Record<string, unknown>;
}) => {
	const page = Number(params.page ?? 1);
	const size = Number(params.size ?? 10);
	// [Claude] team_id and state are not in the contract yet: the register filters of US_05.02.
	const teamIds = toList(params.team_id).map(String);
	const states = toList(params.state);
	const found = getSchedules()
		.filter((item) => matchesQuery(item.name, params.q))
		.filter((item) => !teamIds.length || teamIds.includes(item.team?.id ?? ''))
		.filter((item) => !states.length || states.includes(item.state))
		.sort(compareBy(params.sort));
	const start = (page - 1) * size;
	return {
		items: found
			.slice(start, start + size)
			.map(({ agents: _agents, ...item }) => item),
		next: found.length > start + size,
	};
};

/* [Claude] ----------------------------------------------------------- Mutations */

// [Claude] The server answers int64 as a string, whatever the client sent.
const toInt64 = (value: unknown) =>
	value === undefined || value === null ? undefined : String(value);

const createWorkingSchedule = ({ body }: { body: Record<string, unknown> }) => {
	const item = (body.item ?? {}) as WfmWorkingSchedule;
	checkName(item.name);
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
	setSchedules([
		created,
		...getSchedules(),
	]);
	save();
	return {
		item: created,
	};
};

const isSameLookup = (a?: WfmLookupEntity, b?: WfmLookupEntity) =>
	(a?.id ?? '') === (b?.id ?? '');

const updateWorkingSchedule = ({
	body,
	pathParams: [id],
}: {
	body: Record<string, unknown>;
	pathParams: string[];
}) => {
	const schedule = findSchedule(id);
	const item = (body.item ?? {}) as WfmWorkingSchedule;
	checkEtag(schedule, item.etag);
	if (schedule.state !== Draft) {
		throw new MockHttpError(
			400,
			'service.working_schedule.state',
			'Only a draft schedule can be edited',
		);
	}
	checkName(item.name);
	// [Claude] A new team rebuilds the agents; shifts are not in the mock yet.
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
	save();
	return {
		item: schedule,
	};
};

const updateBlockOutsideActivity = ({
	body,
	pathParams: [id],
}: {
	body: Record<string, unknown>;
	pathParams: string[];
}) => {
	const schedule = findSchedule(id);
	checkEtag(schedule, body.etag);
	if (schedule.state === Archived) {
		throw new MockHttpError(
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
	save();
	return {
		item: schedule,
	};
};

const deleteWorkingSchedule = ({
	pathParams: [id],
}: {
	pathParams: string[];
}) => {
	const schedule = findSchedule(id);
	if (schedule.state === Active) {
		throw new MockHttpError(
			400,
			'storage.working_schedule.active',
			'An active schedule cannot be deleted',
		);
	}
	setSchedules(getSchedules().filter((item) => item.id !== id));
	save();
	return {
		id,
	};
};

const ID = '(\\d+)';

export const workingSchedulesMockRoutes: MockRoute[] = [
	{
		method: 'get',
		path: new RegExp(`^${BASE_PATH}$`),
		handler: searchWorkingSchedule,
	},
	{
		method: 'post',
		path: new RegExp(`^${BASE_PATH}$`),
		handler: createWorkingSchedule,
	},
	{
		method: 'get',
		path: new RegExp(`^${BASE_PATH}/${ID}$`),
		handler: ({ pathParams: [id] }) => ({
			item: findSchedule(id),
		}),
	},
	{
		method: 'put',
		path: new RegExp(`^${BASE_PATH}/${ID}$`),
		handler: updateWorkingSchedule,
	},
	{
		method: 'patch',
		path: new RegExp(`^${BASE_PATH}/${ID}/block_outside_activity$`),
		handler: updateBlockOutsideActivity,
	},
	{
		method: 'delete',
		path: new RegExp(`^${BASE_PATH}/${ID}$`),
		handler: deleteWorkingSchedule,
	},
];
