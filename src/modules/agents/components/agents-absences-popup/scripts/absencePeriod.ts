import type { WfmAbsenceType } from '@webitel/api-services/gen/models';
import { dateToUtcDayTimestamp } from '@webitel/api-services/utils';

/**
 * [Claude] A row of the Absences tab: the type (none until chosen) and the period, both days included. `start`/`end` as time ranges are named,
 * so the ranges' validation reads them; the days are as `wt-datepicker` in UTC gives them, 00:00 UTC epoch ms.
 */
export interface AbsencePeriod {
	typeId?: WfmAbsenceType;
	start: number;
	end: number;
}

/** [Claude] A new row: no type, both dates today (00:00 UTC), so they go to the backend as they are. Shared by the popup's first row and the tab's add. */
export const getDefaultAbsencePeriod = (): AbsencePeriod => {
	const today = Number(dateToUtcDayTimestamp(new Date()));
	return {
		start: today,
		end: today,
	};
};
