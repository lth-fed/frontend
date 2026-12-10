import { API_ORIGIN, publicFetch } from './clients';
import { DEMO_MODE } from './call';

/**
 * Status of a plain-text healthcheck, or `null` when the request never
 * reached the server. Goes through `publicFetch` so it works before
 * login and without a valid session; the body is ignored (only the
 * status matters).
 */
async function probe(path: string): Promise<number | null> {
	try {
		const response = await publicFetch(new Request(`${API_ORIGIN}${path}`));
		return response.status;
	} catch {
		return null;
	}
}

/**
 * Coarse signal for offline / degraded backends. The endpoint returns
 * plain text 200/503; this wrapper smooths both fetch-throws and 5xx
 * into a `'down'` so UI can show a banner without unwinding via
 * `apiError`. We deliberately swap on a *successful* 200 only.
 */
export async function healthcheck(): Promise<'ok' | 'down'> {
	if (DEMO_MODE) return 'ok';
	return (await probe('/v0/healthcheck')) === 200 ? 'ok' : 'down';
}

/**
 * True when the backend serves the next major API version (v1 answers
 * its healthcheck). This build still speaks v0, so an active v1 means
 * the user needs a new app build to keep up with the API. Anything
 * else — 404 (v1 not rolled out yet), 5xx, offline — is not a version
 * signal.
 */
export async function nextApiIsLive(): Promise<boolean> {
	if (DEMO_MODE) return false;
	return (await probe('/v1/healthcheck')) === 200;
}
