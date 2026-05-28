import { CLIENT_TABLE_FEATURES } from '$lib/clients.constants';
import { getDataTableInitialSearchParams } from '$lib/components/conta-eco-table';

export function load({ url }) {
	return {
		initialSearchParams: getDataTableInitialSearchParams(url, CLIENT_TABLE_FEATURES)
	};
}
