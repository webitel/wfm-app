import type {
	WfmCalendarDay,
	WfmHoliday,
	WfmScheduleCalendar,
	WfmScheduleCalendarWeek,
	WfmWorkingSchedule,
} from '@webitel/api-services/gen-wire/models';
import { WfmAbsenceType } from '@webitel/api-services/gen-wire/models';

// [Claude] Shifts of the agents in the wire format of SearchAgentsWorkingSchedule: snake_case, epoch ms as strings.
// [Claude] Times are in the browser's time zone; the cases go round by agent and day, to see every look of the cell.

const DAY = 24 * 60 * 60 * 1000;

const causes = [
	'Lunch',
	'Break',
	'Standup',
	'Training',
	'Coaching',
	'Meeting',
];

/** [Claude] `'2026-10-06'`, `'09:30'` → epoch ms string; `'+1 06:00'` — the next day. */
const at = (date: string, time: string) => {
	const [shift, clock] = time.startsWith('+')
		? time.slice(1).split(' ')
		: [
				'0',
				time,
			];
	return String(new Date(`${date}T${clock}`).getTime() + Number(shift) * DAY);
};

const pause = (date: string, index: number, from: string, to: string) => ({
	id: `${date}-${index}`,
	cause: {
		id: String(index + 1),
		name: causes[index % causes.length],
	},
	start_at: at(date, from),
	end_at: at(date, to),
});

const shift = (
	date: string,
	from: string,
	to: string,
	pauses: [
		string,
		string,
	][] = [],
) => ({
	id: `${date}-${from}`,
	start_at: at(date, from),
	end_at: at(date, to),
	pauses: pauses.map(([start, end], index) => pause(date, index, start, end)),
});

const PAUSES: [
	string,
	string,
][] = [
	[
		'10:30',
		'10:45',
	],
	[
		'13:00',
		'14:00',
	],
	[
		'15:30',
		'15:45',
	],
	[
		'16:30',
		'17:00',
	],
	[
		'17:15',
		'17:30',
	],
];

/**
 * [Claude] The cases of the cell: 1, 2, 5, 3, 4 pauses, split, a night shift, and shifts at other times
 * (early, late, short, with 2–4 pauses in one hour — Day shows them in rows and «+N»).
 */
const cases = [
	(date: string) => [
		shift(date, '09:00', '18:00', PAUSES.slice(1, 2)),
	],
	(date: string) => [
		shift(date, '09:00', '18:00', PAUSES.slice(0, 2)),
	],
	(date: string) => [
		shift(date, '09:30', '18:15', PAUSES),
	],
	(date: string) => [
		shift(date, '09:00', '13:00', PAUSES.slice(0, 1)),
		shift(date, '13:00', '18:00'),
	],
	(date: string) => [
		shift(date, '22:00', '+1 06:00', [
			[
				'+1 01:00',
				'+1 01:30',
			],
		]),
	],
	(date: string) => [
		shift(date, '08:00', '17:00', PAUSES.slice(0, 3)),
	],
	(date: string) => [
		shift(date, '10:00', '19:00', PAUSES.slice(0, 4)),
	],
	(date: string) => [
		shift(date, '07:00', '15:00', [
			[
				'08:15',
				'08:30',
			],
			[
				'11:00',
				'11:45',
			],
			[
				'13:20',
				'13:30',
			],
		]),
	],
	(date: string) => [
		shift(date, '12:00', '21:00', [
			[
				'14:00',
				'14:10',
			],
			[
				'14:20',
				'14:30',
			],
			[
				'14:40',
				'14:50',
			],
			[
				'18:00',
				'18:45',
			],
		]),
	],
	(date: string) => [
		shift(date, '11:15', '16:45', [
			[
				'12:00',
				'12:15',
			],
			[
				'12:20',
				'12:35',
			],
			[
				'12:40',
				'12:55',
			],
			[
				'12:56',
				'12:59',
			],
			[
				'15:05',
				'15:20',
			],
		]),
	],
	(date: string) => [
		shift(date, '08:30', '12:30', [
			[
				'10:00',
				'10:15',
			],
		]),
		shift(date, '14:00', '20:00', [
			[
				'16:00',
				'16:30',
			],
			[
				'16:40',
				'16:50',
			],
		]),
	],
	(date: string) => [
		shift(date, '13:45', '22:00', [
			[
				'15:00',
				'15:15',
			],
			[
				'17:30',
				'18:00',
			],
			[
				'20:10',
				'20:20',
			],
			[
				'20:30',
				'20:40',
			],
		]),
	],
	(date: string) => [
		shift(date, '06:00', '14:30', [
			[
				'07:45',
				'08:00',
			],
			[
				'09:05',
				'09:20',
			],
			[
				'09:30',
				'09:40',
			],
			[
				'12:00',
				'12:45',
			],
		]),
	],
];

/** [Claude] The same random numbers on every load (mulberry32), so the schedule does not jump between reloads. */
const random = (seed: number) => () => {
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** [Claude] Minutes from 00:00 → `at()` time: `570` → `'09:30'`, after midnight `1470` → `'+1 00:30'`. */
const toTime = (minutes: number) => {
	const day = Math.floor(minutes / 1440);
	const rest = minutes % 1440;
	const clock = `${String(Math.floor(rest / 60)).padStart(2, '0')}:${String(rest % 60).padStart(2, '0')}`;
	return day ? `+${day} ${clock}` : clock;
};

const PAUSE_MINUTES = [
	10,
	15,
	15,
	30,
	45,
	60,
];

/**
 * [Claude] A random shift: starts at 06:00–14:45 by 15 min, lasts 4–10 h, 0–7 pauses at random times (by 5 min), so
 * Day gets 1–4+ pauses in one hour too.
 */
const randomShift = (date: string, seed: number) => {
	const next = random(seed);
	const pick = (from: number, to: number) =>
		from + Math.floor(next() * (to - from + 1));
	const start = pick(24, 59) * 15;
	const end = start + pick(8, 20) * 30;
	const pauses = Array.from(
		{
			length: pick(0, 7),
		},
		() => {
			const from = start + pick(1, (end - start) / 5 - 13) * 5;
			const length = PAUSE_MINUTES[pick(0, PAUSE_MINUTES.length - 1)];
			return [
				from,
				Math.min(from + length, end),
			];
		},
	)
		.sort(([a], [b]) => a - b)
		.map(
			([from, to]) =>
				[
					toTime(from),
					toTime(to),
				] as [
					string,
					string,
				],
		);
	return [
		shift(date, toTime(start), toTime(end), pauses),
	];
};

const ABSENCES = [
	WfmAbsenceType.AbsenceTypeVacation,
	WfmAbsenceType.AbsenceTypeSickday,
	WfmAbsenceType.AbsenceTypeDayoff,
];

/** [Claude] Every 9 days the agent is away for 2, shifted by agent, the types go round: Vacation, Sickday, Dayoff. */
const getAbsence = (agentIndex: number, dayIndex: number) => {
	const index = dayIndex + agentIndex * 2;
	return index % 9 < 2
		? ABSENCES[Math.floor(index / 9) % ABSENCES.length]
		: undefined;
};

/** [Claude] Mon–Fri 9:00–18:00, Saturday and Sunday without ranges (days off), as the calendar of SearchAgentsWorkingSchedule. */
const WORKING_DAY: WfmCalendarDay = {
	ranges: [
		{
			start: 540,
			end: 1080,
		},
	],
};

const week: WfmScheduleCalendarWeek = {
	0: {},
	1: WORKING_DAY,
	2: WORKING_DAY,
	3: WORKING_DAY,
	4: WORKING_DAY,
	5: WORKING_DAY,
	6: {},
};

export const scheduleCalendarMock: WfmScheduleCalendar = {
	time_zone: 'Europe/Kyiv',
	week,
};

/** [Claude] Two holidays: the 4th and the 18th day of the schedule. */
export const getScheduleHolidays = (
	schedule: WfmWorkingSchedule,
): WfmHoliday[] =>
	[
		3,
		17,
	].map((index) => ({
		date: String(Number(schedule.start_date_at) + index * DAY),
		name: `Holiday ${index + 1}`,
	}));

/** [Claude] A day off by the calendar (Saturday, Sunday) or a holiday: no shifts there. */
const isDayOff = (time: number, holidays: WfmHoliday[]) =>
	!week[new Date(time).getUTCDay()].ranges ||
	holidays.some(({ date }) => Number(date) === time);

/**
 * [Claude] The agent's days of the schedule: `date` is 00:00 UTC of the day, as the backend sends it. An absence, or on a
 * working day a shift (a hand-made case every 3rd day, a random one else); days off and holidays have no shifts.
 */
export const getAgentShifts = (
	schedule: WfmWorkingSchedule,
	agentIndex: number,
) => {
	const days = [];
	const holidays = getScheduleHolidays(schedule);
	for (
		let time = Number(schedule.start_date_at);
		time <= Number(schedule.end_date_at);
		time += DAY
	) {
		const date = new Date(time).toISOString().slice(0, 10);
		const dayIndex = days.length;
		const absence = getAbsence(agentIndex, dayIndex);
		if (absence) {
			days.push({
				date: String(time),
				absence,
				absence_id: `${agentIndex}-${date}`,
				shifts: [],
			});
			continue;
		}
		if (isDayOff(time, holidays)) continue;
		days.push({
			date: String(time),
			shifts:
				(agentIndex + dayIndex) % 3
					? randomShift(date, agentIndex * 1000 + dayIndex)
					: cases[(agentIndex + dayIndex) % cases.length](date),
		});
	}
	return days;
};
