import { form } from '$app/server';
import { invalid, redirect } from '@sveltejs/kit';
import * as v from 'valibot';

const password = v.pipe(v.string(), v.minLength(6, 'La contraseña debe tener al menos 6 caracteres'));

export const login = form(
	v.object({
		email: v.pipe(v.string(), v.email('Introduce un correo electrónico válido')),
		password
	}),
	async () => {
		redirect(303, '/panel');
	}
);

export const register = form(
	v.object({
		email: v.pipe(v.string(), v.email('Introduce un correo electrónico válido')),
		password,
		confirmPassword: password
	}),
	async ({ password, confirmPassword }, issue) => {
		if (password !== confirmPassword) {
			invalid(issue.confirmPassword('Las contraseñas no coinciden'));
		}

		redirect(303, '/panel');
	}
);
