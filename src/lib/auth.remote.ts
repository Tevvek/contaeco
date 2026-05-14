import { form, getRequestEvent } from '$app/server';
import { invalid, redirect } from '@sveltejs/kit';
import { loginSchema, registerSchema } from '$lib/auth.schemas';
import { auth } from '$lib/server/auth';
import { setFlash } from '$lib/server/flash';

function safeRedirectTo(redirectTo: string | undefined) {
	if (!redirectTo) return '/panel';
	if (!redirectTo.startsWith('/') || redirectTo.startsWith('//')) return '/panel';
	if (!redirectTo.startsWith('/panel')) return '/panel';

	return redirectTo;
}

export const login = form(loginSchema, async ({ email, password, redirectTo }) => {
	const event = getRequestEvent();

	try {
		await auth.api.signInEmail({
			body: { email, password },
			headers: event.request.headers
		});
	} catch {
		invalid('Correo electrónico o contraseña incorrectos');
	}

	redirect(303, safeRedirectTo(redirectTo));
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

export const logout = form(async () => {
	const event = getRequestEvent();

	await auth.api.signOut({ headers: event.request.headers });

	setFlash(event.cookies, {
		type: 'success',
		message: 'Has cerrado sesión correctamente.'
	});

	redirect(303, '/acceder');
});
