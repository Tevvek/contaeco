import type { Cookies } from '@sveltejs/kit';

export const FLASH_COOKIE = 'contaeco_flash';

export type Flash = {
	type: 'warning' | 'info' | 'error' | 'success';
	message: string;
};

export function setFlash(cookies: Cookies, flash: Flash) {
	cookies.set(FLASH_COOKIE, encodeURIComponent(JSON.stringify(flash)), {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: false,
		maxAge: 60
	});
}

export function consumeFlash(cookies: Cookies) {
	const value = cookies.get(FLASH_COOKIE);

	if (!value) return null;

	cookies.delete(FLASH_COOKIE, { path: '/' });

	try {
		return JSON.parse(decodeURIComponent(value)) as Flash;
	} catch {
		return null;
	}
}
