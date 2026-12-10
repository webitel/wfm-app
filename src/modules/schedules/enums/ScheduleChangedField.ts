// [Claude] Which edit of a schedule decides what happens to its shifts on save (US_05.04).
export const ScheduleChangedField = {
	// [Claude] Name, skills, switch, timeline or a wider period: the shifts stay.
	Other: 'other',
	// [Claude] A narrower period: the shifts outside it are deleted.
	Period: 'period',
	// [Claude] Team or calendar: every shift is deleted.
	Assignment: 'assignment',
} as const;

export type ScheduleChangedField =
	(typeof ScheduleChangedField)[keyof typeof ScheduleChangedField];
