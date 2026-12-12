import type { WfmWorkingSchedule } from '@webitel/api-services/gen/models';
import { workingScheduleSchema } from '@webitel/api-services/validations';
import { createCardStore } from '@webitel/ui-datalist/card';

import { WorkingSchedulesAPI } from '../../api/workingSchedules';
import { SchedulesNamespace } from '../../namespace';

export const useScheduleCardStore = createCardStore<WfmWorkingSchedule>({
	namespace: `${SchedulesNamespace}/card`,
	apiModule: WorkingSchedulesAPI,
	standardValidationSchema: workingScheduleSchema,
});
