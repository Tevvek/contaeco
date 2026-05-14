import { form } from '$app/server';
import { invalid, redirect } from '@sveltejs/kit';
import { loginSchema, registerSchema } from '$lib/auth.schemas';

export const login = form(loginSchema, async () => {
	redirect(303, '/panel');
});

export const register = form(registerSchema, async ({ password, confirmPassword }, issue) => {
	if (password !== confirmPassword) {
		invalid(issue.confirmPassword('Las contraseñas no coinciden'));
	}

	redirect(303, '/panel');
});
