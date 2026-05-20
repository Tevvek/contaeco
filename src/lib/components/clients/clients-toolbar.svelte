<script lang="ts">
	import { CLIENT_COLUMNS } from '$lib/clients.constants';
	import { getClientListContext } from './client-list-context.svelte';
	import { buttonVariants } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';

	const list = getClientListContext();
</script>

<div class="flex flex-wrap items-center gap-2">
	<Input
		class="max-w-xs"
		aria-label="Buscar clientes"
		placeholder="Buscar clientes..."
		value={list.uiParams.buscar}
		oninput={(e) => {
			list.setParam('buscar', e.currentTarget.value);
			list.resetPage();
		}}
	/>
	<select
		class="w-44 rounded-md border border-input bg-background py-2 pr-9 pl-3 text-sm"
		aria-label="Filtrar por tipo de cliente"
		value={list.uiParams.tipo}
		onchange={(e) => {
			list.setParam('tipo', e.currentTarget.value);
			list.resetPage();
		}}
	>
		<option value="todos">Todos los tipos</option><option value="company">Empresas</option><option
			value="self_employed">Autónomos</option
		><option value="individual">Particulares</option>
	</select>
	<select
		class="w-36 rounded-md border border-input bg-background py-2 pr-9 pl-3 text-sm"
		aria-label="Filtrar por estado"
		value={list.uiParams.estado}
		onchange={(e) => {
			list.setParam('estado', e.currentTarget.value);
			list.resetPage();
		}}
	>
		<option value="todos">Todos</option><option value="true">Activos</option><option value="false"
			>Archivados</option
		>
	</select>
	<div class="ml-auto">
		<DropdownMenu.Root bind:open={list.columnsOpen}>
			<DropdownMenu.Trigger class={buttonVariants({ variant: 'outline' })}>Columnas</DropdownMenu.Trigger>
			<DropdownMenu.Content align="end" sideOffset={8} class="max-h-96 w-64 overflow-auto">
				<DropdownMenu.Label class="bg-popover sticky -top-1 z-20 -mx-1 -mt-1 border-b px-3 pt-3 pb-2 shadow-sm">Mostrar columnas</DropdownMenu.Label>
				{#each CLIENT_COLUMNS as [key, label]}
					<DropdownMenu.CheckboxItem
						closeOnSelect={false}
						checked={list.visible[key]}
						disabled={list.isRequiredColumn(key)}
						onCheckedChange={(v) => list.toggleColumn(key, v === true)}
						>{label}</DropdownMenu.CheckboxItem
					>
				{/each}
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</div>
</div>
