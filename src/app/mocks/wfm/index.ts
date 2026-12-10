import type { AxiosInstance } from 'axios';

import { createMockInstance } from './mockAdapter';
import { workingSchedulesMockRoutes } from './workingSchedules.mock';

let instance: AxiosInstance | undefined;

export const getWfmMockInstance = () => {
	instance ??= createMockInstance([
		...workingSchedulesMockRoutes,
	]);
	return instance;
};
