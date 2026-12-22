import { setupWorker } from 'msw/browser';

import { agentAbsencesHandlers } from './agents/handlers';
import { workingSchedulesHandlers } from './schedules/handlers';

export const worker = setupWorker(
	...workingSchedulesHandlers,
	...agentAbsencesHandlers,
);
