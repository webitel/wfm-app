import { WorkingSchedulesAPI } from '@webitel/api-services/api';
import { createTableStore } from '@webitel/ui-datalist';
import { SchedulesNamespace } from '../../namespace';
import { headers } from './_internals/headers';

export const useSchedulesDatalistStore = createTableStore(
	`${SchedulesNamespace}/datalist`,
	{
		apiModule: WorkingSchedulesAPI,
		headers,
	},
);
