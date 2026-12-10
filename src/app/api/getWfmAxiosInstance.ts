import { getWfmMockInstance } from '../mocks/wfm';

/**
 * [Claude] The axios instance for the WFM services of webitel/protos#532: the in-memory mock
 * while VITE_WFM_MOCK is 'true' (the backend is not built yet), otherwise undefined, so a
 * generated service falls back to the default instance.
 */
export const getWfmAxiosInstance = () =>
	import.meta.env.VITE_WFM_MOCK === 'true' ? getWfmMockInstance() : undefined;
