// [Claude] An edit of a schedule that deletes shifts on save (US_05.04).
export const ScheduleChangedField = {
	// [Claude] A narrower period: the shifts outside it are deleted.
	Period: 'period',
	// [Claude] Team or calendar: every shift is deleted.
	Assignment: 'assignment',
} as const;

export type ScheduleChangedField =
	(typeof ScheduleChangedField)[keyof typeof ScheduleChangedField];
