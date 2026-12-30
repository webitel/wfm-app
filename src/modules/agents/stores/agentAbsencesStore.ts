import { AgentAbsenceAPI } from '@webitel/api-services/api';
import { createTableStore } from '@webitel/ui-datalist';

import { AgentsNamespace } from '../namespace';

/** [Claude] The agents with their absences in the shown period (the `date` filter). */
export const useAgentAbsencesStore = createTableStore(
	`${AgentsNamespace}/absences`,
	{
		apiModule: AgentAbsenceAPI,
		headers: [],
		disablePersistence: true,
		isAppendDataList: true,
	},
);
