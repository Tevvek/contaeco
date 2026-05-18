import { validateSearchParams } from 'runed/kit';
import { CLIENTS_SEARCH_PARAMS_SCHEMA } from '$lib/clients.search-params';

export const load = ({ url }) => {
	const { data: initialSearchParams } = validateSearchParams(url, CLIENTS_SEARCH_PARAMS_SCHEMA);

	return { initialSearchParams };
};
