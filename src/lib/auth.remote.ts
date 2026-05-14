import { form, getRequestEvent } from '$app/server';
import { invalid, redirect } from '@sveltejs/kit';
import { loginSchema, registerSchema } from '$lib/auth.schemas';
import { auth } from '$lib/server/auth';

export const login = form(loginSchema, async ({ email, password }) => {
	const event = getRequestEvent();

	try {
		await auth.api.signInEmail({
			body: { email, password },
			headers: event.request.headers
		});
	} catch {
		invalid('Correo electrónico o contraseña incorrectos');
	}

	redirect(303, '/panel');
});

export const register = form(registerSchema, async ({ email, password, confirmPassword }, issue) => {
	const event = getRequestEvent();

	if (password !== confirmPassword) {
		invalid(issue.confirmPassword('Las contraseñas no coinciden'));
	}

	try {
		await auth.api.signUpEmail({
			body: { email, password, name: email },
			headers: event.request.headers
		});
	} catch {
		invalid('No se ha podido crear la cuenta');
	}

	redirect(303, '/panel');
});
