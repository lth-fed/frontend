import { registerPlugin } from '@capacitor/core';
import type { SearchBarPlugin } from './definitions';

export const searchBar = registerPlugin<SearchBarPlugin>('SearchBar', {
	web: () => import('./web').then((module) => new module.SearchBarWeb())
});
