import { setupWorker } from 'msw/browser';

import { workingSchedulesHandlers } from './schedules/handlers';

export const worker = setupWorker(...workingSchedulesHandlers);
