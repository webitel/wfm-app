import type {
	WfmLookupEntity,
	WfmWorkingSchedule,
} from '@webitel/api-services/gen-wire/models';
import { WfmWorkingScheduleState } from '@webitel/api-services/gen-wire/models';

// [Claude] Working schedules in the wire format of webitel/protos#532: snake_case, int64 as strings.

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

/** [Claude] The agents of a team; teams are not mocked, so every team gets made-up ones. */
export const getTeamAgents = (
	team: WfmLookupEntity | undefined,
	count: number,
) =>
	Array.from(
		{
			length: count,
		},
		(_, index) => ({
			id: `${team?.id ?? 0}${String(index + 1).padStart(3, '0')}`,
			name: `${AGENT_NAMES[index % AGENT_NAMES.length]} ${index + 1}`,
		}),
	);

export const AGENTS_PER_NEW_TEAM = 12;

// [Claude] Teams with no forecast calculation: the server gives their schedules no forecast hours.
export const TEAMS_WITHOUT_FORECAST = [
	teams.retention.id,
];

let lastId = 0;
export const nextId = () => String(++lastId);
export const newEtag = () => Math.random().toString(36).slice(2, 10);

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
export const workingSchedulesMock: WfmWorkingSchedule[] = [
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
