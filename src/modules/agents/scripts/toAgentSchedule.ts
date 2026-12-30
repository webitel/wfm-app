import type {
	WfmAgentAbsences,
	WfmAgentWorkingSchedule,
} from '@webitel/api-services/gen/models';
import { toRaw } from 'vue';

/**
 * [Claude] The schedule made from each item of the list, by the item itself. The next page is appended to the same list,
 * so the loaded agents keep their days, and `wt-scheduler` renders only the new rows, not all of them again.
 * An item is not changed in place (a reload brings new ones), so the schedule made once stays right.
 */
const schedulesByItem = new WeakMap<
	WfmAgentAbsences,
	WfmAgentWorkingSchedule
>();

/** [Claude] An agent's absences as the days of `wt-scheduler`: the shape the schedule page gets from the API (`WfmAgentWorkingSchedule`). */
export const toAgentSchedule = (
	item: WfmAgentAbsences,
): WfmAgentWorkingSchedule => {
	// [Claude] By the raw item: the same item may come as its reactive proxy or as itself.
	const key = toRaw(item);
	let agentSchedule = schedulesByItem.get(key);
	if (!agentSchedule) {
		const { agent, absences = [] } = item;
		agentSchedule = {
			agent,
			schedule: absences.map(({ absentAt, typeId, id }) => ({
				date: absentAt,
				absence: typeId,
				absenceId: id,
			})),
		};
		schedulesByItem.set(key, agentSchedule);
	}
	return agentSchedule;
};
