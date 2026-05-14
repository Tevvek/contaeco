import { createContext } from 'svelte';
import type { RemoteFormField, RemoteFormFieldValue } from '@sveltejs/kit';

export class RemoteFieldState {
	constructor(
		public field: RemoteFormField<RemoteFormFieldValue>,
		public id: string
	) {}
}

export const [getRemoteFormField, setRemoteFormField] = createContext<RemoteFieldState>();
