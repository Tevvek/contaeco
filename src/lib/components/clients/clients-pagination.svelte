<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { getClientListContext } from './client-list-context.svelte';

	const PAGE_SIZE_OPTIONS = [10, 20, 50];
	const list = getClientListContext();
</script>

<div class="flex flex-wrap items-center justify-between gap-3 text-sm">
	<div class="text-muted-foreground">
		{list.pagination.total} cliente(s). {list.tableRows.length} visibles en esta página.
	</div>
	<div class="flex items-center gap-2">
		<span>Clientes por página</span>
		<select
			class="w-20 rounded-md border border-input bg-background py-1 pr-8 pl-2"
			aria-label="Clientes por página"
			value={list.uiParams.porPagina}
			onchange={(e) => {
				list.setParam('porPagina', Number(e.currentTarget.value));
				list.resetPage();
			}}
			>{#each PAGE_SIZE_OPTIONS as option}<option value={option}>{option}</option>{/each}</select
		>
		<Button
			variant="outline"
			size="sm"
			disabled={list.pagination.page <= 1}
			onclick={() => list.setParam('pagina', list.pagination.page - 1)}>Anterior</Button
		>
		<span>Página {list.pagination.page} de {list.pagination.pageCount}</span>
		<Button
			variant="outline"
			size="sm"
			disabled={list.pagination.page >= list.pagination.pageCount}
			onclick={() => list.setParam('pagina', list.pagination.page + 1)}>Siguiente</Button
		>
	</div>
</div>
