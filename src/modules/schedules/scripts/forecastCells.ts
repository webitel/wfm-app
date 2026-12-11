import { SchedulerForecastState, SchedulerView } from '@webitel/ui-sdk/enums';
import {
	type SchedulerDate,
	type SchedulerForecast,
	type SchedulerForecastBar,
	type SchedulerPeriod,
	toSchedulerDate,
} from '@webitel/ui-sdk/modules/Scheduler';
import { eachDayOfInterval, format, parseISO } from 'date-fns';
import { minutesInDay, minutesInHour } from 'date-fns/constants';
import { formatInTimeZone } from 'date-fns-tz';

import { ForecastStatePercent } from '../enums/ForecastStatePercent';

/** [Claude] An epoch-milliseconds value of the WFM API: a number or an int64 string. */
type Epoch = number | string;

/**
 * [Claude] One hour of ReadWorkingScheduleForecast (camelCase): how many agents the hour needs.
 * `date` is the day of the hour (00:00 UTC), `startAt` the real start of the hour.
 */
export interface ForecastHour {
	date?: Epoch;
	startAt?: Epoch;
	agents?: number;
}

/**
 * [Claude] ReadWorkingSchedulePlanned (camelCase): agents on a shift per 15-minute slot (a missing
 * slot has 0) and per working date (00:00 UTC).
 */
export interface Planned {
	slots?: {
		startAt?: Epoch;
		agents?: number;
	}[];
	days?: {
		date?: Epoch;
		agents?: number;
	}[];
}

// [Claude] US_05.11: Day shows 4 planned bars an hour, one per 15 minutes.
const SLOT_MINUTES = 15;
const SLOTS_IN_HOUR = minutesInHour / SLOT_MINUTES;
const HOURS_IN_DAY = minutesInDay / minutesInHour;

/**
 * [Claude] The colour of a planned bar by its share of the forecast. No forecast (0) needs nobody,
 * so whatever is planned is enough.
 */
export const getForecastState = (
	planned: number,
	forecast: number,
): Exclude<SchedulerForecastState, typeof SchedulerForecastState.Forecast> => {
	if (forecast <= 0) return SchedulerForecastState.Success;
	const percent = (planned / forecast) * 100;
	if (percent <= ForecastStatePercent.Error)
		return SchedulerForecastState.Error;
	if (percent <= ForecastStatePercent.Warning)
		return SchedulerForecastState.Warning;
	return SchedulerForecastState.Success;
};

/** [Claude] `YYYY-MM-DD HH:mm` of a real moment on the wall clock of `timeZone`. */
const toZonedSlotKey = (
	epoch: Epoch | undefined,
	timeZone: string,
): string | undefined => {
	if (epoch === undefined || epoch === '') return undefined;
	const value = Number(epoch);
	if (!Number.isFinite(value)) return undefined;
	return formatInTimeZone(value, timeZone, 'yyyy-MM-dd HH:mm');
};

/**
 * [Claude] `YYYY-MM-DD HH:mm` of an hour and minute of a day, as the wall clock shows it. A string,
 * not a Date: a moment of a local Date would move on a daylight saving day.
 */
const toSlotKey = (date: SchedulerDate, hour: number, minute: number) =>
	`${date} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

/** [Claude] Every day of a period, both ends included. */
const getPeriodDays = ({ from, to }: SchedulerPeriod): SchedulerDate[] =>
	eachDayOfInterval({
		start: parseISO(from),
		end: parseISO(to),
	}).map((day) => format(day, 'yyyy-MM-dd'));

const bar = (
	value: number,
	state: SchedulerForecastState,
	forecast: number,
	planned: number,
): SchedulerForecastBar => ({
	value,
	state,
	tooltip: {
		forecast,
		planned,
	},
});

/** [Claude] Week / Month: a cell per day, the grey forecast (its busiest hour) and the planned agents. */
export const getForecastDayCells = ({
	period,
	forecast = [],
	planned,
}: {
	period: SchedulerPeriod;
	forecast?: ForecastHour[];
	planned?: Planned;
}): SchedulerForecast => {
	const forecastByDay: Record<SchedulerDate, number> = {};
	for (const { date, agents } of forecast) {
		const key = toSchedulerDate(date);
		if (key)
			forecastByDay[key] = Math.max(forecastByDay[key] ?? 0, agents ?? 0);
	}
	const plannedByDay: Record<SchedulerDate, number> = {};
	for (const { date, agents } of planned?.days ?? []) {
		const key = toSchedulerDate(date);
		if (key) plannedByDay[key] = agents ?? 0;
	}

	return Object.fromEntries(
		getPeriodDays(period).map((day) => {
			const dayForecast = forecastByDay[day] ?? 0;
			const dayPlanned = plannedByDay[day] ?? 0;
			return [
				day,
				{
					bars: [
						bar(
							dayForecast,
							SchedulerForecastState.Forecast,
							dayForecast,
							dayPlanned,
						),
						bar(
							dayPlanned,
							getForecastState(dayPlanned, dayForecast),
							dayForecast,
							dayPlanned,
						),
					],
				},
			];
		}),
	);
};

/**
 * [Claude] Day: a cell per hour of `date` on the wall clock of `timeZone`, the forecast of the hour
 * above its 4 planned slots; a slot is coloured by its share of the forecast of its hour.
 */
export const getForecastHourCells = ({
	date,
	timeZone,
	forecast = [],
	planned,
}: {
	date: SchedulerDate;
	timeZone: string;
	forecast?: ForecastHour[];
	planned?: Planned;
}): SchedulerForecast => {
	const forecastByHour: Record<string, number> = {};
	for (const { startAt, agents } of forecast) {
		const key = toZonedSlotKey(startAt, timeZone);
		if (key) forecastByHour[key] = agents ?? 0;
	}
	const plannedBySlot: Record<string, number> = {};
	for (const { startAt, agents } of planned?.slots ?? []) {
		const key = toZonedSlotKey(startAt, timeZone);
		if (key) plannedBySlot[key] = agents ?? 0;
	}

	return Object.fromEntries(
		Array.from(
			{
				length: HOURS_IN_DAY,
			},
			(_, hour) => {
				const hourForecast = forecastByHour[toSlotKey(date, hour, 0)] ?? 0;
				return [
					hour,
					{
						hourForecast,
						bars: Array.from(
							{
								length: SLOTS_IN_HOUR,
							},
							(_, slot) => {
								const slotPlanned =
									plannedBySlot[toSlotKey(date, hour, slot * SLOT_MINUTES)] ??
									0;
								return bar(
									slotPlanned,
									getForecastState(slotPlanned, hourForecast),
									hourForecast,
									slotPlanned,
								);
							},
						),
					},
				];
			},
		),
	);
};

/** [Claude] The cells of the Forecast row for a view and the period it shows. */
export const getForecastCells = ({
	view,
	period,
	timeZone,
	forecast,
	planned,
}: {
	view: SchedulerView;
	period: SchedulerPeriod;
	timeZone: string;
	forecast?: ForecastHour[];
	planned?: Planned;
}): SchedulerForecast =>
	view === SchedulerView.Day
		? getForecastHourCells({
				date: period.from,
				timeZone,
				forecast,
				planned,
			})
		: getForecastDayCells({
				period,
				forecast,
				planned,
			});
