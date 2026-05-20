import { validateSearchParams } from 'runed/kit';
import { CONCEPTS_SEARCH_PARAMS_SCHEMA } from '$lib/concepts.search-params';

export const load = ({ url }) => {
	const { data: initialSearchParams } = validateSearchParams(url, CONCEPTS_SEARCH_PARAMS_SCHEMA);
	return { initialSearchParams };
};
