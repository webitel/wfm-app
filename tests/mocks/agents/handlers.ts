import type { WfmCreateAgentsAbsencesRequest } from '@webitel/api-services/gen-wire/models';
import { delay, HttpResponse, http } from 'msw';
import { matchesSearch, PAGE_DELAY, paginateItems } from '../utils';
import { agentAbsencesMock } from './agentAbsencesMock';

// [Claude] SearchAgentsAbsences (AgentAbsenceAPI of api-services calls it): the agents by name with their absences in `date.from`–`date.to`.
const baseUrl = `${import.meta.env.VITE_API_URL}/wfm/agents/absences`;

const DAY_MS = 86400000;

let lastAbsenceId = 1000;

/**
 * [Claude] The mock agents belong to no team, supervisor or skill, and the filters' lookups come from the real backend.
 * So a chosen id `n` stands for every `step`-th agent, from the `n % step`-th: any of a filter's ids (OR).
 */
const matchesLookupIds = (agentId: unknown, ids: string[], step: number) =>
	!ids.length || ids.some((id) => Number(agentId) % step === Number(id) % step);

export const agentAbsencesHandlers = [
	http.get(baseUrl, async ({ request }) => {
		// [Claude] As a real backend: the next page comes a bit later, so scrolling shows the agents appended.
		await delay(PAGE_DELAY);
		const query = new URL(request.url).searchParams;
		const from = Number(query.get('date.from') ?? 0);
		const to = Number(query.get('date.to') ?? Number.MAX_SAFE_INTEGER);
		// [Claude] An agent without absences in the period comes without absences.
		const found = agentAbsencesMock
			// [Claude] Each filter narrows the list (AND).
			.filter(
				({ agent }) =>
					matchesSearch(agent?.name, query.get('q')) &&
					matchesLookupIds(agent?.id, query.getAll('team_id'), 2) &&
					matchesLookupIds(agent?.id, query.getAll('supervisor_id'), 3) &&
					matchesLookupIds(agent?.id, query.getAll('skill_id'), 5),
			)
			.map(({ agent, absences = [] }) => ({
				agent,
				absences: absences.filter(
					({ absent_at }) =>
						Number(absent_at) >= from && Number(absent_at) <= to,
				),
			}));
		const { items, next } = paginateItems(found, {
			page: Number(query.get('page') ?? 1),
			size: Number(query.get('size') ?? 10),
		});
		return HttpResponse.json({
			items,
			next,
			total: String(found.length),
		});
	}),
	// [Claude] CreateAgentsAbsences: every day of each range for each agent, replacing the absence that day had (the search shows them after the reload).
	http.post(baseUrl, async ({ request }) => {
		const { items = [], agent_ids: agentIds = [] } =
			(await request.json()) as WfmCreateAgentsAbsencesRequest;
		const changed = agentAbsencesMock.filter(({ agent }) =>
			agentIds.includes(String(agent?.id)),
		);
		changed.forEach((agentAbsences) => {
			items.forEach(({ type_id, date_from, date_to }) => {
				for (
					let day = Number(date_from);
					day <= Number(date_to);
					day += DAY_MS
				) {
					const absentAt = String(day);
					agentAbsences.absences = [
						...(agentAbsences.absences ?? []).filter(
							({ absent_at }) => absent_at !== absentAt,
						),
						{
							id: String(++lastAbsenceId),
							absent_at: absentAt,
							type_id,
						},
					];
				}
			});
		});
		return HttpResponse.json({
			items: changed,
		});
	}),
];
