import { WfmWorkingScheduleState } from '@webitel/api-services/gen/models';
import { ChipColor } from '@webitel/ui-sdk/enums';

// [Claude] Figma: Active green, Draft red, Archived grey.
export const ScheduleStateColorMap: Record<WfmWorkingScheduleState, ChipColor> =
	{
		[WfmWorkingScheduleState.WorkingScheduleStateUnspecified]:
			ChipColor.SECONDARY,
		[WfmWorkingScheduleState.WorkingScheduleStateDraft]: ChipColor.ERROR,
		[WfmWorkingScheduleState.WorkingScheduleStatePending]: ChipColor.WARNING,
		[WfmWorkingScheduleState.WorkingScheduleStateActive]: ChipColor.SUCCESS,
		[WfmWorkingScheduleState.WorkingScheduleStateArchived]: ChipColor.SECONDARY,
	};
