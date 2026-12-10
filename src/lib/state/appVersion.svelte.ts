import { nextApiIsLive } from '$lib/api/healthcheck';

/**
 * Sticky "this build is too old" flag. Set once the backend serves the
 * next major API version (see `nextApiIsLive`); it never clears within
 * a session because only an app update can fix it.
 */
export const appUpdate = $state({ required: false });

export async function checkAppVersion(): Promise<void> {
	if (await nextApiIsLive()) appUpdate.required = true;
}
