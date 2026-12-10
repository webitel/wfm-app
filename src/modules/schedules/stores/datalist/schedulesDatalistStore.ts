import { createTableStore } from '@webitel/ui-datalist';

import { WorkingSchedulesAPI } from '../../api/workingSchedules';
import { SchedulesNamespace } from '../../namespace';
import { headers } from './_internals/headers';

export const useSchedulesDatalistStore = createTableStore(
	`${SchedulesNamespace}/datalist`,
	{
		apiModule: WorkingSchedulesAPI,
		headers,
	},
);
