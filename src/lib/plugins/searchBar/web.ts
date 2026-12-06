import { WebPlugin } from '@capacitor/core';
import type { SearchBarPlugin } from './definitions';

/** Web fallback for SearchBar. */
export class SearchBarWeb extends WebPlugin implements SearchBarPlugin {
	/** SearchBar is not available in the browser. */
	async configure(): Promise<void> {
		throw this.unavailable('configure is not available on web');
	}

	/** SearchBar is not available in the browser. */
	async show(): Promise<void> {
		throw this.unavailable('show is not available on web');
	}

	/** SearchBar is not available in the browser. */
	async hide(): Promise<void> {
		throw this.unavailable('hide is not available on web');
	}
}
