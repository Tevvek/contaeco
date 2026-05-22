<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button } from '$lib/components/ui/button';
</script>

<main class="flex flex-col gap-4 p-4 md:p-6">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div>
			<h1 class="text-2xl font-semibold tracking-tight">Conceptos</h1>
			<p class="text-sm text-muted-foreground">
				Gestiona productos y servicios reutilizables para presupuestos y facturas.
			</p>
		</div>
		<Button href={resolve('/panel/conceptos/nuevo')}>Añadir concepto</Button>
	</div>
</main>
