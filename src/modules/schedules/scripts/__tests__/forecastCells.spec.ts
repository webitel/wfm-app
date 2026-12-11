import { SchedulerForecastState, SchedulerView } from '@webitel/ui-sdk/enums';
import { describe, expect, it } from 'vitest';

import {
	getForecastCells,
	getForecastDayCells,
	getForecastHourCells,
	getForecastState,
} from '../forecastCells';

const utc = (iso: string) => Date.parse(iso);

describe('getForecastState', () => {
	it('is error up to 25 % of the forecast, included', () => {
		expect(getForecastState(25, 100)).toBe(SchedulerForecastState.Error);
		expect(getForecastState(0, 100)).toBe(SchedulerForecastState.Error);
	});

	it('is warning from 26 % up to 50 %, included', () => {
		expect(getForecastState(26, 100)).toBe(SchedulerForecastState.Warning);
		expect(getForecastState(50, 100)).toBe(SchedulerForecastState.Warning);
	});

	it('is success above 50 %', () => {
		expect(getForecastState(51, 100)).toBe(SchedulerForecastState.Success);
		expect(getForecastState(150, 100)).toBe(SchedulerForecastState.Success);
	});

	it('is success when the forecast is 0', () => {
		expect(getForecastState(0, 0)).toBe(SchedulerForecastState.Success);
		expect(getForecastState(3, 0)).toBe(SchedulerForecastState.Success);
	});
});

describe('getForecastDayCells', () => {
	it('takes the busiest hour of a day as its forecast', () => {
		const day = String(utc('2026-10-06T00:00:00Z'));
		const cells = getForecastDayCells({
			period: {
				from: '2026-10-06',
				to: '2026-10-06',
			},
			forecast: [
				{
					date: day,
					agents: 3,
				},
				{
					date: day,
					agents: 7,
				},
				{
					date: day,
					agents: 5,
				},
			],
		});
		expect(cells['2026-10-06'].bars[0].value).toBe(7);
	});

	it('colours planned by the forecast, and missing days are 0', () => {
		const cells = getForecastDayCells({
			period: {
				from: '2026-10-05',
				to: '2026-10-06',
			},
			forecast: [
				{
					date: utc('2026-10-05T00:00:00Z'),
					agents: 40,
				},
			],
			planned: {
				days: [
					{
						date: utc('2026-10-05T00:00:00Z'),
						agents: 10,
					},
					{
						date: utc('2026-10-06T00:00:00Z'),
						agents: 4,
					},
				],
			},
		});

		const tooltip = {
			forecast: 40,
			planned: 10,
		};
		expect(cells['2026-10-05']).toEqual({
			bars: [
				{
					value: 40,
					state: SchedulerForecastState.Forecast,
					tooltip,
				},
				{
					value: 10,
					state: SchedulerForecastState.Error,
					tooltip,
				},
			],
		});
		const [grey, planned] = cells['2026-10-06'].bars;
		expect(grey.value).toBe(0);
		expect(planned.state).toBe(SchedulerForecastState.Success);
	});
});

describe('getForecastHourCells', () => {
	it('reads hours and slots in the calendar zone, a missing slot is 0', () => {
		// [Claude] Kyiv is UTC+3 in October: 09:00 there is 06:00 UTC.
		const cells = getForecastHourCells({
			date: '2026-10-06',
			timeZone: 'Europe/Kyiv',
			forecast: [
				{
					startAt: utc('2026-10-06T06:00:00Z'),
					agents: 8,
				},
			],
			planned: {
				slots: [
					{
						startAt: utc('2026-10-06T06:00:00Z'),
						agents: 2,
					},
					{
						startAt: utc('2026-10-06T06:30:00Z'),
						agents: 8,
					},
				],
			},
		});

		expect(Object.keys(cells)).toHaveLength(24);
		expect(cells[9].hourForecast).toBe(8);
		expect(
			cells[9].bars.map(({ value, state }) => [
				value,
				state,
			]),
		).toEqual([
			[
				2,
				SchedulerForecastState.Error,
			],
			[
				0,
				SchedulerForecastState.Error,
			],
			[
				8,
				SchedulerForecastState.Success,
			],
			[
				0,
				SchedulerForecastState.Error,
			],
		]);
	});
});

describe('getForecastCells', () => {
	it('counts hours of the first day for Day and days of the period otherwise', () => {
		const period = {
			from: '2026-10-05',
			to: '2026-10-11',
		};
		expect(
			Object.keys(
				getForecastCells({
					view: SchedulerView.Day,
					period,
					timeZone: 'UTC',
				}),
			),
		).toHaveLength(24);
		expect(
			Object.keys(
				getForecastCells({
					view: SchedulerView.Week,
					period,
					timeZone: 'UTC',
				}),
			),
		).toEqual([
			'2026-10-05',
			'2026-10-06',
			'2026-10-07',
			'2026-10-08',
			'2026-10-09',
			'2026-10-10',
			'2026-10-11',
		]);
	});
});
