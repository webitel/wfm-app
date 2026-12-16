import { AgentAbsenceAPI } from '@webitel/api-services/api';
import type { WfmAgentAbsences } from '@webitel/api-services/gen/models';
import { createTableStore } from '@webitel/ui-datalist';

import { AgentsNamespace } from '../namespace';
import { toAgentSchedule } from '../scripts/toAgentSchedule';

/** [Claude] The agents with their absences in the shown period, as the days of `wt-scheduler`. */
export const useAgentAbsencesStore = createTableStore(AgentsNamespace, {
	apiModule: {
		/** [Claude] `date` — the shown period, `{ from, to }` in the backend's day format (`toUtcDay`). */
		getList: async ({ date, ...params }) => {
			const { items = [], next } = await AgentAbsenceAPI.getList({
				...params,
				dateFrom: date?.from,
				dateTo: date?.to,
			});
			return {
				items: (items as WfmAgentAbsences[]).map(toAgentSchedule),
				next,
			};
		},
	},
	headers: [],
	disablePersistence: true,
});
