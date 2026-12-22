import { delay, HttpResponse, http } from 'msw';
import { matchesSearch, PAGE_DELAY, paginateItems } from '../utils';
import { agentAbsencesMock } from './agentAbsencesMock';

// [Claude] SearchAgentsAbsences (AgentAbsenceAPI of api-services calls it): the agents by name with their absences in `date.from`–`date.to`.
const baseUrl = `${import.meta.env.VITE_API_URL}/wfm/agents/absences`;

export const agentAbsencesHandlers = [
	http.get(baseUrl, async ({ request }) => {
		// [Claude] As a real backend: the next page comes a bit later, so scrolling shows the agents appended.
		await delay(PAGE_DELAY);
		const query = new URL(request.url).searchParams;
		const from = Number(query.get('date.from') ?? 0);
		const to = Number(query.get('date.to') ?? Number.MAX_SAFE_INTEGER);
		// [Claude] An agent without absences in the period comes without absences.
		const found = agentAbsencesMock
			.filter(({ agent }) => matchesSearch(agent?.name, query.get('q')))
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
];
