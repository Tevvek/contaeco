import type { Handle } from '@sveltejs/kit';
import { redirect } from '@sveltejs/kit';
import { building } from '$app/environment';
import { auth } from '$lib/server/auth';
import { setFlash } from '$lib/server/flash';
import { svelteKitHandler } from 'better-auth/svelte-kit';

function safeRedirectTo(pathname: string, search: string) {
	const target = `${pathname}${search}`;
	return target.startsWith('/panel') ? target : '/panel';
}

const handleBetterAuth: Handle = async ({ event, resolve }) => {
	const session = await auth.api.getSession({ headers: event.request.headers });

	if (session) {
		event.locals.session = session.session;
		event.locals.user = session.user;
	}

	if (event.url.pathname.startsWith('/panel') && !session) {
		setFlash(event.cookies, {
			type: 'warning',
			message: 'Tienes que iniciar sesión para acceder al panel.'
		});

		const redirectTo = safeRedirectTo(event.url.pathname, event.url.search);
		redirect(303, `/acceder?redirectTo=${encodeURIComponent(redirectTo)}`);
	}

	if ((event.url.pathname === '/acceder' || event.url.pathname === '/registro') && session) {
		setFlash(event.cookies, {
			type: 'info',
			message: 'Ya has iniciado sesión.'
		});

		redirect(303, '/panel');
	}

	return svelteKitHandler({ event, resolve, auth, building });
};

export const handle: Handle = handleBetterAuth;
