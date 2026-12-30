import type { getAgentShifts } from './agentShiftsMock';

// [Claude] ReadWorkingScheduleForecast and ReadWorkingSchedulePlanned in the wire format (webitel/protos#532): snake_case, epoch ms as strings.
// [Claude] Hours are in the browser's time zone, as the shifts of agentShiftsMock.
// [Claude] The forecast is already `days` + `hours`, as agreed with the backend: the real API still gives only `items` until it ships.

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const SLOT = 15 * MINUTE;

/** [Claude] The days of `date.from`–`date.to` (the last one included), as 00:00 UTC in epoch ms. */
const getDays = (from: number, to: number) =>
	Array.from(
		{
			length: Math.floor((to - from) / DAY) + 1,
		},
		(_, index) => from + index * DAY,
	);

/** [Claude] The agents an hour needs: 8–24 from 08:00 to 20:00, by a formula so reloads keep them; 0–3 at the edges, 0 at night. */
const getNeededAgentsCount = (dayIndex: number, hour: number) => {
	if (hour >= 8 && hour < 20) return 8 + ((dayIndex * 7 + hour * 13) % 17);
	if (hour >= 6 && hour < 22) return (dayIndex + hour) % 4;
	return 0;
};

/** [Claude] The forecast of every hour of the day. */
const getDayHours = (day: number) => {
	const start = new Date(
		`${new Date(day).toISOString().slice(0, 10)}T00:00`,
	).getTime();
	const dayIndex = Math.floor(day / DAY);
	return Array.from(
		{
			length: 24,
		},
		(_, hour) => ({
			date: String(day),
			start_at: String(start + hour * HOUR),
			agents: getNeededAgentsCount(dayIndex, hour),
		}),
	);
};

/**
 * [Claude] The forecast of the period: `hours` — every hour; `days` — one number a day, here the busiest hour
 * (the backend decides the real rule).
 */
export const getForecastMock = (from: number, to: number) => {
	const days = getDays(from, to).map((day) => ({
		date: String(day),
		hours: getDayHours(day),
	}));
	return {
		days: days.map(({ date, hours }) => ({
			date,
			agents: Math.max(...hours.map(({ agents }) => agents)),
		})),
		hours: days.flatMap(({ hours }) => hours),
	};
};

type AgentDay = ReturnType<typeof getAgentShifts>[number];

/** [Claude] The agent is in the slot: a shift runs in it, and no pause covers the whole slot. */
const isInSlot = (day: AgentDay, slot: number) =>
	(day.shifts ?? []).some(
		(shift) =>
			Number(shift.start_at) < slot + SLOT &&
			Number(shift.end_at) > slot &&
			!shift.pauses.some(
				(pause) =>
					Number(pause.start_at) <= slot && Number(pause.end_at) >= slot + SLOT,
			),
	);

/** [Claude] The 15-minute slots each of the day's shifts runs in (a shift's first slot starts at or before it). */
const getDaySlots = (day: AgentDay): number[] =>
	(day.shifts ?? []).flatMap((shift) => {
		const slots: number[] = [];
		for (
			let slot = Math.floor(Number(shift.start_at) / SLOT) * SLOT;
			slot < Number(shift.end_at);
			slot += SLOT
		) {
			slots.push(slot);
		}
		return slots;
	});

/** [Claude] `days` — the agents with a shift on the day; `slots` — the agents on a shift and not on a pause; 0 is left out. */
export const getPlannedMock = (agentsDays: AgentDay[][]) => {
	const days: Record<string, number> = {};
	const slots: Record<number, number> = {};
	for (const agentDays of agentsDays) {
		for (const day of agentDays) {
			if (!day.shifts?.length) continue;
			days[day.date] = (days[day.date] ?? 0) + 1;
			for (const slot of new Set(getDaySlots(day))) {
				if (isInSlot(day, slot)) slots[slot] = (slots[slot] ?? 0) + 1;
			}
		}
	}
	return {
		days: Object.entries(days).map(([date, agents]) => ({
			date,
			agents,
		})),
		slots: Object.entries(slots).map(([startAt, agents]) => ({
			start_at: startAt,
			agents,
		})),
	};
};
