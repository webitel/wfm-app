import type { WfmAgentAbsences } from '@webitel/api-services/gen-wire/models';
import { WfmAbsenceType } from '@webitel/api-services/gen-wire/models';
import { addDays, format, startOfToday } from 'date-fns';
import { getTeamAgents } from '../schedules/workingSchedulesMock';

// [Claude] Agents with absences in the wire format of SearchAgentsAbsences: snake_case, dates as 00:00 UTC epoch ms strings.
// [Claude] Days count from today, so every view opened on today has absences of all three types.

/** [Claude] A local day → 00:00 UTC of it in epoch ms, as the backend sends a day: `new Date(2026, 9, 6)` → `'1791244800000'`. */
const toUtcDayTimestamp = (day: Date) =>
	String(Date.parse(`${format(day, 'yyyy-MM-dd')}T00:00:00Z`));

const Vacation = WfmAbsenceType.AbsenceTypeVacation;
const Sickday = WfmAbsenceType.AbsenceTypeSickday;
const Dayoff = WfmAbsenceType.AbsenceTypeDayoff;

/** [Claude] Ranges of an agent: the type, the first day from today and the number of days. */
const RANGES: [
	WfmAbsenceType,
	number,
	number,
][][] = [
	[
		[
			Vacation,
			-3,
			5,
		],
		[
			Dayoff,
			8,
			1,
		],
	],
	[
		[
			Sickday,
			1,
			2,
		],
		[
			Dayoff,
			6,
			1,
		],
		[
			Vacation,
			14,
			7,
		],
	],
	[
		[
			Dayoff,
			-1,
			1,
		],
		[
			Sickday,
			4,
			3,
		],
	],
	[
		[
			Vacation,
			2,
			8,
		],
	],
	[],
	[
		[
			Sickday,
			-6,
			4,
		],
		[
			Dayoff,
			3,
			2,
		],
	],
	[
		[
			Dayoff,
			0,
			1,
		],
		[
			Vacation,
			10,
			5,
		],
	],
	[
		[
			Sickday,
			5,
			1,
		],
		[
			Sickday,
			12,
			2,
		],
	],
	[
		[
			Vacation,
			-10,
			14,
		],
	],
	[
		[
			Dayoff,
			-2,
			1,
		],
		[
			Dayoff,
			2,
			1,
		],
		[
			Dayoff,
			9,
			1,
		],
	],
];

/** [Claude] More agents than a page (10), so the Agents page scrolls and appends; the ranges go round, so every page has absences. */
const AGENTS_COUNT = 30;

let lastId = 0;

export const agentAbsencesMock: WfmAgentAbsences[] = getTeamAgents(
	{
		id: '900',
	},
	AGENTS_COUNT,
).map((agent, index) => ({
	agent,
	absences: RANGES[index % RANGES.length].flatMap(([type, from, days]) =>
		Array.from(
			{
				length: days,
			},
			(_, offset) => ({
				id: String(++lastId),
				absent_at: toUtcDayTimestamp(addDays(startOfToday(), from + offset)),
				type_id: type,
			}),
		),
	),
}));
