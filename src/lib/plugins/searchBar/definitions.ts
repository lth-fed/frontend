export interface SearchBarConfigureOptions {
	/** Placeholder shown in the empty field */
	placeholder?: string;

	/** Current text; only applied when it differs from the native field */
	text?: string;

	/** Whether the search bar is visible */
	visible?: boolean;
}

export interface SearchBarChangeEvent {
	text: string;
}

export interface SearchBarPlugin {
	configure(options: SearchBarConfigureOptions): Promise<void>;

	show(): Promise<void>;

	hide(): Promise<void>;

	/** Fires on every edit, including the clear button */
	addListener(
		eventName: 'textChange',
		listenerFunc: (event: SearchBarChangeEvent) => void
	): Promise<{ remove: () => void }>;
}
