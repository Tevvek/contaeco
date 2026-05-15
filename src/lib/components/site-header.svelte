<script lang="ts">
	import { page } from "$app/state";
	import { Separator } from "$lib/components/ui/separator/index.js";
	import * as Sidebar from "$lib/components/ui/sidebar/index.js";

	const labels: Record<string, string> = {
		"/panel": "Panel",
		"/panel/principal": "Panel",
		"/panel/presupuestos": "Presupuestos",
		"/panel/facturas": "Facturas",
		"/panel/facturas/nueva": "Crear factura",
		"/panel/clientes": "Clientes",
		"/panel/servicios": "Servicios",
		"/panel/ajustes": "Ajustes",
	};

	const title = $derived(labels[page.url.pathname] ?? "Panel");
</script>

<header
	class="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)"
>
	<div class="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
		<Sidebar.Trigger class="-ms-1" />
		<Separator orientation="vertical" class="mx-2 data-[orientation=vertical]:h-4" />
		<h1 class="text-base font-medium">{title}</h1>
	</div>
</header>
