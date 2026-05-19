import type { Page } from '@sveltejs/kit';

// TYPES
export type BreadcrumbItem = {
	label: string;
	href?: string;
};

export type BreadcrumbPage = Pick<Page, 'params' | 'route' | 'data'> & { url: URL };
export type BreadcrumbResolverResult = BreadcrumbItem | BreadcrumbItem[] | undefined;
export type BreadcrumbResolver = (
	page: BreadcrumbPage,
	href: string
) => BreadcrumbResolverResult | Promise<BreadcrumbResolverResult>;
export type BreadcrumbMeta = BreadcrumbResolver | BreadcrumbResolverResult;

// HELPERS
/** Define un breadcrumb con validación de tipos sin repetir anotaciones. */
export function defineBreadcrumb<const Breadcrumb extends BreadcrumbMeta>(breadcrumb: Breadcrumb) {
	return breadcrumb;
}
