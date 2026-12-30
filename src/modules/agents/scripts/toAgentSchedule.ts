import type {
	WfmAgentAbsences,
	WfmAgentWorkingSchedule,
} from '@webitel/api-services/gen/models';

/** [Claude] An agent's absences as the days of `wt-scheduler`: the shape the schedule page gets from the API (`WfmAgentWorkingSchedule`). */
export const toAgentSchedule = ({
	agent,
	absences = [],
}: WfmAgentAbsences): WfmAgentWorkingSchedule => ({
	agent,
	schedule: absences.map(({ absentAt, typeId, id }) => ({
		date: absentAt,
		absence: typeId,
		absenceId: id,
	})),
});
