import type { LayoutServerLoad } from './$types';
import { consumeFlash } from '$lib/server/flash';

export const load: LayoutServerLoad = ({ cookies }) => {
	return {
		flash: consumeFlash(cookies)
	};
};
