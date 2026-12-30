import type { WfmAbsenceType } from '@webitel/api-services/gen/models';
import { getToday, getUserTimeZone } from '@webitel/api-services/utils';

/**
 * [Claude] A row of the Absences tab: the type (none until chosen) and the period, both days included. `start`/`end` as time ranges are named,
 * so the ranges' validation reads them; the days are as `wt-datepicker` in UTC gives them, 00:00 UTC epoch ms.
 */
export interface AbsencePeriod {
	typeId?: WfmAbsenceType;
	start: number;
	end: number;
}

/**
 * [Claude] A new row: no type, both dates today (00:00 UTC), so they go to the backend as they are. Shared by the popup's first row and the tab's add.
 * Today is the user's, as the scheduler shows it on the Agents page; `Date.parse('2026-12-30')` is 00:00 UTC of that day.
 */
export const getDefaultAbsencePeriod = (): AbsencePeriod => {
	const today = Date.parse(getToday(getUserTimeZone()));
	return {
		start: today,
		end: today,
	};
};
