import { page } from '$app/state';
import type { BreadcrumbItem, BreadcrumbMeta, BreadcrumbPage } from '$lib/breadcrumb';

type BreadcrumbEntry = {
	pattern: string;
	breadcrumb: BreadcrumbMeta;
};

// CONSTANTS
const BREADCRUMB_MODULES = import.meta.glob<{ breadcrumb?: BreadcrumbMeta }>(
	['/src/routes/**/+layout.svelte', '/src/routes/**/+page.svelte'],
	{ eager: true }
);

let breadcrumbEntries: BreadcrumbEntry[] | null = null;

// HELPERS
/** Convierte una ruta de fichero SvelteKit en patrón de ruta. */
function routePathFromFilePath(filePath: string) {
	const route = filePath
		.replace('/src/routes', '')
		.replace(/\/\+page\.svelte$/, '')
		.replace(/\/\+layout\.svelte$/, '')
		.replace(/\/\(.*?\)/g, '');

	return route || '/';
}

/** Carga los breadcrumbs exportados por layouts y páginas. */
function getBreadcrumbEntries() {
	breadcrumbEntries ??= Object.entries(BREADCRUMB_MODULES)
		.flatMap(([filePath, module]) => {
			if (!module?.breadcrumb) return [];
			return [{ pattern: routePathFromFilePath(filePath), breadcrumb: module.breadcrumb }];
		})
		.sort((a, b) => a.pattern.split('/').length - b.pattern.split('/').length);

	return breadcrumbEntries;
}

/** Divide una ruta en segmentos navegables. */
function segments(pathname: string) {
	return pathname.split('/').filter(Boolean);
}

/** Genera los hrefs parciales para la ruta actual. */
function hrefsForPathname(pathname: string) {
	const parts = segments(pathname);
	return parts.map((_, index) => `/${parts.slice(0, index + 1).join('/')}`);
}

/** Comprueba si un patrón SvelteKit coincide con un href concreto. */
function patternMatchesHref(pattern: string, href: string) {
	const patternParts = segments(pattern);
	const hrefParts = segments(href);
	if (patternParts.length !== hrefParts.length) return false;

	return patternParts.every(
		(part, index) => (part.startsWith('[') && part.endsWith(']')) || part === hrefParts[index]
	);
}

/** Resuelve un breadcrumb estático o dinámico a items renderizables. */
async function resolveBreadcrumb(breadcrumb: BreadcrumbMeta, page: BreadcrumbPage, href: string) {
	const result = typeof breadcrumb === 'function' ? await breadcrumb(page, href) : breadcrumb;

	return (Array.isArray(result) ? result : result ? [result] : []).map((item) => ({
		...item,
		href: item.href ?? href
	}));
}

/** Captura los datos de página necesarios para resolver breadcrumbs. */
function snapshotPage(): BreadcrumbPage {
	return {
		url: new URL(page.url.href),
		params: { ...page.params },
		route: { id: page.route.id },
		data: page.data
	};
}

// FACTORIES
/** Crea un resolver reactivo de breadcrumbs para la ruta actual. */
export function createBreadcrumbs() {
	const pathname = $derived(page.url.pathname);
	const pageSnapshot = $derived(snapshotPage());

	return async () => {
		const snap = pageSnapshot;
		const entries = getBreadcrumbEntries();

		const resolved = await Promise.all(
			hrefsForPathname(pathname).flatMap((href) =>
				entries
					.filter((entry) => patternMatchesHref(entry.pattern, href))
					.map(async (entry): Promise<BreadcrumbItem[]> => {
						return await resolveBreadcrumb(entry.breadcrumb, snap, href);
					})
			)
		);

		return resolved.flat();
	};
}
