import { createSearchParamsSchema } from 'runed/kit';

export const CONCEPTS_SEARCH_PARAMS_SCHEMA = createSearchParamsSchema({
	buscar: { type: 'string', default: '' },
	tipo: { type: 'string', default: 'todos' },
	estado: { type: 'string', default: 'todos' },
	pagina: { type: 'number', default: 1 },
	porPagina: { type: 'number', default: 10 }
});
