import { computedAsync } from '@vueuse/core';
import type { SchedulerView } from '@webitel/ui-sdk/enums';
import type {
	SchedulerForecast,
	SchedulerPeriod,
} from '@webitel/ui-sdk/modules/Scheduler';
import { type MaybeRefOrGetter, ref, toValue } from 'vue';

import { WorkingSchedulesAPI } from '../api/workingSchedules';
import { getForecastCells } from '../scripts/forecastCells';

/**
 * [Claude] The cells of the Forecast row for the period the Scheduler shows (US_05.11): forecast and
 * planned agents read together and counted for the view, so the row never mixes two periods or views.
 * Read again when the schedule, the period or the view changes.
 */
export const useScheduleForecast = (
	scheduleId: MaybeRefOrGetter<string | undefined>,
	view: MaybeRefOrGetter<SchedulerView>,
) => {
	// [Claude] The days the Scheduler shows: set by its change event, null until it mounts.
	const period = ref<SchedulerPeriod | null>(null);

	// [Claude] null until the first answer: the Scheduler shows no Forecast row before it.
	// [Claude] An answer of a period no longer shown is dropped by computedAsync itself.
	const forecast = computedAsync<SchedulerForecast | null>(
		async () => {
			// [Claude] Read before the first await: only these are tracked.
			const itemId = toValue(scheduleId);
			const shownPeriod = period.value;
			const shownView = toValue(view);
			if (!itemId || !shownPeriod) return null;

			const [hours, planned] = await Promise.all([
				WorkingSchedulesAPI.getForecast({
					itemId,
					period: shownPeriod,
				}),
				WorkingSchedulesAPI.getPlanned({
					itemId,
					period: shownPeriod,
				}),
			]);
			return getForecastCells({
				view: shownView,
				period: shownPeriod,
				// [Claude] The browser zone stands in until the schedule gives its calendar's.
				timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
				forecast: hours,
				planned,
			});
		},
		null,
		{
			// [Claude] The API has shown the error already.
			onError: () => {},
		},
	);

	return {
		forecast,
		period,
	};
};
