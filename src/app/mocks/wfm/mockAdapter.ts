import axios, {
	type AxiosAdapter,
	AxiosError,
	type AxiosInstance,
	type AxiosResponse,
	type InternalAxiosRequestConfig,
	type Method,
} from 'axios';

/**
 * [Claude] A stand-in for the WFM backend until it is built: an axios instance whose adapter
 * answers from memory, in the wire format of the contract (webitel/protos#532): snake_case,
 * int64 as strings, enums by name. Generated services take it as their instance, so the API
 * modules are the same code that will call the real backend.
 */

const LATENCY_MS = 300;

export interface MockRequest {
	params: Record<string, unknown>;
	body: Record<string, unknown>;
	pathParams: string[];
}

export type MockHandler = (request: MockRequest) => unknown;

export interface MockRoute {
	method: Method;
	path: RegExp;
	handler: MockHandler;
}

/** [Claude] A refusal in the shape the Webitel gateway sends: `id` is the error id of the contract. */
export class MockHttpError extends Error {
	constructor(
		readonly status: number,
		readonly id: string,
		readonly detail: string,
	) {
		super(detail);
	}
}

const parseBody = (data: unknown) =>
	typeof data === 'string' && data ? JSON.parse(data) : (data ?? {});

const toAxiosError = (
	error: MockHttpError,
	config: InternalAxiosRequestConfig,
) => {
	const response: AxiosResponse = {
		data: {
			id: error.id,
			code: error.status,
			detail: error.detail,
		},
		status: error.status,
		statusText: error.id,
		headers: {},
		config,
	};
	return new AxiosError(
		error.detail,
		String(error.status),
		config,
		null,
		response,
	);
};

const wait = () => new Promise((resolve) => setTimeout(resolve, LATENCY_MS));

const createMockAdapter =
	(routes: MockRoute[]): AxiosAdapter =>
	async (config) => {
		await wait();
		const method = (config.method ?? 'get').toLowerCase();
		const url = config.url ?? '';
		const route = routes.find(
			(item) => item.method === method && item.path.test(url),
		);
		if (!route) {
			throw toAxiosError(
				new MockHttpError(404, 'mock.route.not_found', `${method} ${url}`),
				config,
			);
		}
		try {
			const data = route.handler({
				params: config.params ?? {},
				body: parseBody(config.data),
				pathParams: url.match(route.path)?.slice(1) ?? [],
			});
			return {
				data,
				status: 200,
				statusText: 'OK',
				headers: {},
				config,
			};
		} catch (error) {
			if (error instanceof MockHttpError) throw toAxiosError(error, config);
			throw error;
		}
	};

export const createMockInstance = (routes: MockRoute[]): AxiosInstance =>
	axios.create({
		adapter: createMockAdapter(routes),
	});
