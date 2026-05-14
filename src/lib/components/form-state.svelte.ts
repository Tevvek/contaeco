import { createContext } from 'svelte';

export class FormState {
	submitting = $state(false);
}

export const [getFormState, setFormState] = createContext<FormState>();
