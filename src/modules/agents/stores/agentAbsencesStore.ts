import { AgentAbsenceAPI } from '@webitel/api-services/api';
import { createTableStore } from '@webitel/ui-datalist';

import { AgentsNamespace } from '../namespace';

/** [Claude] The agents with their absences in the shown period. */
export const useAgentAbsencesStore = createTableStore(
	`${AgentsNamespace}/absences`,
	{
		apiModule: {
			/** [Claude] `date` — the shown period, `{ from, to }` in the backend's day format (`toUtcDay`). */
			getList: ({ date, ...params }) =>
				AgentAbsenceAPI.getList({
					...params,
					dateFrom: date?.from,
					dateTo: date?.to,
				}),
		},
		headers: [],
		disablePersistence: true,
	},
);
