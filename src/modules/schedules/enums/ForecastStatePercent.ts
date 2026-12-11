// [Claude] US_05.11: the highest share of the forecast, in %, a planned bar of each colour covers.
// [Claude] Up to Error is red, up to Warning orange, more is green.
export const ForecastStatePercent = {
	Error: 25,
	Warning: 50,
} as const;

export type ForecastStatePercent =
	(typeof ForecastStatePercent)[keyof typeof ForecastStatePercent];
