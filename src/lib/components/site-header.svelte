<script lang="ts">
	import { page } from '$app/state';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { getClientBreadcrumbLabel } from '$lib/client-breadcrumb-overrides.svelte';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';

	type BreadcrumbItem = {
		label: string;
		href?: string;
	};

	const labels: Record<string, string> = {
		'/panel': 'Panel',
		'/panel/principal': 'Panel',
		'/panel/presupuestos': 'Presupuestos',
		'/panel/facturas': 'Facturas',
		'/panel/facturas/nueva': 'Crear factura',
		'/panel/clientes': 'Clientes',
		'/panel/clientes/nuevo': 'Nuevo cliente',
		'/panel/servicios': 'Servicios',
		'/panel/ajustes': 'Ajustes'
	};

	function clientDetailLabel() {
		const data = page.data as { clientBreadcrumbLabel?: string };
		return getClientBreadcrumbLabel(page.params.id) ?? data.clientBreadcrumbLabel ?? page.params.id ?? 'Cliente';
	}

	const breadcrumbs: BreadcrumbItem[] = $derived.by(() => {
		const pathname = page.url.pathname;

		if (pathname === '/panel' || pathname === '/panel/principal') {
			return [{ label: 'Panel' }];
		}

		if (pathname === '/panel/clientes') {
			return [
				{ label: 'Panel', href: '/panel' },
				{ label: 'Clientes' }
			];
		}

		if (pathname === '/panel/clientes/nuevo') {
			return [
				{ label: 'Panel', href: '/panel' },
				{ label: 'Clientes', href: '/panel/clientes' },
				{ label: 'Nuevo cliente' }
			];
		}

		if (pathname.startsWith('/panel/clientes/')) {
			return [
				{ label: 'Panel', href: '/panel' },
				{ label: 'Clientes', href: '/panel/clientes' },
				{ label: clientDetailLabel() }
			];
		}

		return [
			{ label: 'Panel', href: '/panel' },
			{ label: labels[pathname] ?? 'Panel' }
		];
	});
</script>

<header
	class="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)"
>
	<div class="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
		<Sidebar.Trigger class="-ms-1" />
		<Separator orientation="vertical" class="mx-2 data-[orientation=vertical]:h-4" />
		<nav aria-label="Miga de pan" class="flex min-w-0 items-center gap-1 text-base font-medium">
			{#each breadcrumbs as item, index}
				{#if index > 0}
					<ChevronRightIcon class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
				{/if}
				{#if item.href}
					<a class="truncate text-muted-foreground transition-colors hover:text-foreground" href={item.href}>
						{item.label}
					</a>
				{:else}
					<span class="truncate">{item.label}</span>
				{/if}
			{/each}
		</nav>
	</div>
</header>
