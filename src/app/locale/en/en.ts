import { WfmSections } from '@webitel/ui-sdk/enums';

import { ScheduleChangedField } from '../../../modules/schedules/enums/ScheduleChangedField';

export default {
	wfm: 'WFM',
	startPage: {
		configuration: {
			name: 'Configurations',
			text: 'This section contains initial module configuration data',
		},
		[WfmSections.Agents]: {
			name: 'Agents',
			text: 'You can see the list of all agents and their schedules',
		},
		[WfmSections.Schedules]: {
			name: 'Schedules',
			text: 'You can create and manage schedules',
		},
	},
	agents: {
		emptyResult: 'No results were found',
	},
	addAbsencePopup: {
		title: 'Add absence',
		absences: 'Absences',
		typeOfAbsence: 'Type of absence',
		agentName: 'Agent name',
	},
	validation: {
		absencePeriodsNotOverlap: 'Absence periods must not overlap',
	},
	configuration: {
		lookups: 'Lookups',
	},
	lookups: {
		pauseTemplates: {
			pauseTemplates: 'Pause template | Pause templates',
			template: 'Template',
			pauseReason: 'Pause reason',
			notSelected: 'Not selected',
			duration: 'Duration (min)',
		},
		shiftTemplates: {
			shiftTemplates: 'Shift template | Shift templates',
			template: 'Template',
			start: 'Start',
			end: 'End',
			duration: 'Duration (hh:mm)',
		},
		workingConditions: {
			workingConditions: 'Working condition | Working conditions',
			workdayDuration: 'Workday duration (hrs)',
			workdaysPerMonth: 'Workdays per month',
			vacationDaysPerYear: 'Vacation days (per year)',
			sickLeavesPerYear: 'Sick leaves (per year)',
			daysOffPerYear: 'Days-off (per year)',
			pauseDuration: 'Pause duration (min)',
		},
	},
	schedules: {
		startDate: 'Start date',
		endDate: 'End date',
		timelineFrom: 'Timeline from',
		timelineTo: 'Timeline to',
		specialTimeSkills: 'Special time skills',
		blockOutsideActivity: 'Block agent activity outside of shift',
		createSchedule: 'Create new schedule',
		editSchedule: 'Edit schedule',
		deleteConfirmationText:
			'Are you sure you want to delete {deletable} of {selected} selected records? Only Draft schedules can be deleted.',
		editConfirmation: 'Edit schedule confirmation',
		editConfirmationText: {
			[ScheduleChangedField.Period]:
				'Shifts outside the new period will be deleted. Do you want to continue?',
			[ScheduleChangedField.Assignment]:
				'All shifts of the schedule will be deleted. Do you want to continue?',
		},
	},
};
