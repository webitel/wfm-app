import type {
	WfmForecastHour,
	WfmPlannedDay,
	WfmPlannedSlot,
} from '@webitel/api-services/gen-wire/models';

// [Claude] Forecast and planned agents of webitel/protos#532 for any period, made up on the fly.
// [Claude] Hours are on the wall clock of the browser: the page reads them in the browser zone
// [Claude] until the schedule gives its calendar's zone.

const MS_IN_DAY = 24 * 60 * 60 * 1000;
const SLOT_MINUTES = 15;

// [Claude] The share of the busiest hour each hour of a day needs: quiet nights, a lunch peak.
const HOUR_SHAPE = [
	0.1,
	0.1,
	0.05,
	0.05,
	0.05,
	0.1,
	0.2,
	0.4,
	0.7,
	0.9,
	1,
	1,
	0.9,
	0.95,
	1,
	0.9,
	0.8,
	0.7,
	0.5,
	0.4,
	0.3,
	0.2,
	0.15,
	0.1,
];

// [Claude] Planned against the forecast, by day: every colour of the row shows up within a week,
// [Claude] both in Day (slots) and in Week / Month (days, × DAY_AGENTS_PER_PEAK_AGENT).
const DAY_COVERAGE = [
	1.1,
	0.9,
	0.3,
	0.12,
	0.7,
	1.3,
	0.2,
];

const PEAK_AGENTS = 36;

// [Claude] Agents with a shift in a day against the most on a shift at once:
// [Claude] shifts start at different hours, so a day has more agents than its busiest slot.
const DAY_AGENTS_PER_PEAK_AGENT = 1.4;

/** [Claude] Every day from `from` to `to` (00:00 UTC, included). */
const getDays = (from: number, to: number) => {
	const days: Date[] = [];
	for (let day = from; day <= to; day += MS_IN_DAY) days.push(new Date(day));
	return days;
};

const dayIndex = (day: Date) => Math.floor(day.getTime() / MS_IN_DAY);

const forecastAt = (day: Date, hour: number) => {
	const weekend = [
		0,
		6,
	].includes(day.getUTCDay());
	const peak = weekend ? PEAK_AGENTS / 2 : PEAK_AGENTS - (dayIndex(day) % 5);
	return Math.round(peak * HOUR_SHAPE[hour]);
};

/** [Claude] The local midnight of a day given as 00:00 UTC. */
const localStart = (day: Date) =>
	new Date(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate());

export const getForecastMock = (from: number, to: number): WfmForecastHour[] =>
	getDays(from, to).flatMap((day) =>
		HOUR_SHAPE.map((_, hour) => {
			const start = localStart(day);
			start.setHours(hour);
			return {
				date: String(day.getTime()),
				start_at: String(start.getTime()),
				agents: forecastAt(day, hour),
			};
		}),
	);

export const getPlannedMock = (
	from: number,
	to: number,
): {
	slots: WfmPlannedSlot[];
	days: WfmPlannedDay[];
} => {
	const slots: WfmPlannedSlot[] = [];
	const days: WfmPlannedDay[] = [];

	getDays(from, to).forEach((day) => {
		const coverage = DAY_COVERAGE[dayIndex(day) % DAY_COVERAGE.length];
		let dayPeak = 0;
		HOUR_SHAPE.forEach((_, hour) => {
			for (let minute = 0; minute < 60; minute += SLOT_MINUTES) {
				// [Claude] A little wobble per slot, so the four bars of an hour differ.
				const wobble = 1 + (((hour + minute / SLOT_MINUTES) % 3) - 1) * 0.15;
				const agents = Math.round(forecastAt(day, hour) * coverage * wobble);
				dayPeak = Math.max(dayPeak, agents);
				// [Claude] Like the server: an empty slot is left out.
				if (!agents) continue;
				const start = localStart(day);
				start.setHours(hour, minute);
				slots.push({
					start_at: String(start.getTime()),
					agents,
				});
			}
		});
		// [Claude] Like the server: a day with no shift is left out.
		if (dayPeak) {
			days.push({
				date: String(day.getTime()),
				agents: Math.round(dayPeak * DAY_AGENTS_PER_PEAK_AGENT),
			});
		}
	});

	return {
		slots,
		days,
	};
};
