import { AgentsWorkingScheduleAPI } from '@webitel/api-services/api';
import { createTableStore } from '@webitel/ui-datalist';

import { SchedulesNamespace } from '../../namespace';

/**
 * [Claude] The agents of the opened schedule with their days: a list nested in the schedule card.
 * Rows have no `id` of their own (the agent is in `agent`), so the entity type stays the default.
 */
export const useScheduleAgentsStore = createTableStore(
	`${SchedulesNamespace}/agents`,
	{
		apiModule: AgentsWorkingScheduleAPI,
		headers: [],
		disablePersistence: true,
		isAppendDataList: true,
	},
);
