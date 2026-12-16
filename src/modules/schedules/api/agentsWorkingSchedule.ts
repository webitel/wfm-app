import { getDefaultGetParams } from '@webitel/api-services/api/defaults';
import {
	applyTransform,
	merge,
	notify,
	sanitizeToWire,
	snakeToCamel,
} from '@webitel/api-services/api/transformers';
import type { WfmAgentWorkingSchedule } from '@webitel/api-services/gen/models';
import { getAgentWorkingScheduleService } from '@webitel/api-services/gen-wire';

/**
 * [Claude] AgentWorkingScheduleService of webitel/protos#532: the agents of a schedule with their days.
 * Lives here, not in api-services, while the backend is a mock; move it there with the backend.
 */

type ListParams = {
	/** [Claude] The schedule: the list is nested in its card. */
	parentId: string;
	page?: number;
	size?: number;
};

const LIST_PARAMS = [
	'page',
	'size',
];

// [Claude] URL of webitel/protos#532: an assumption until the WFM backend is built.
// [Claude] The generated service calls it; the dev mock handlers answer on it.
export const AgentsWorkingScheduleUrl = '/wfm/agents/working_schedules';

const getList = async ({ parentId, ...params }: ListParams) => {
	const requestParams = applyTransform(params, [
		merge(getDefaultGetParams()),
		sanitizeToWire(LIST_PARAMS),
	]);
	try {
		const response =
			await getAgentWorkingScheduleService().agentWorkingScheduleServiceSearchAgentsWorkingSchedule(
				parentId,
				requestParams,
			);
		const { items = [], next = false } = applyTransform(response.data, [
			snakeToCamel(),
		]);
		return {
			items: items as WfmAgentWorkingSchedule[],
			next,
		};
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

export const AgentsWorkingScheduleAPI = {
	getList,
};
