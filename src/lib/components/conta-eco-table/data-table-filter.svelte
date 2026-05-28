<script lang="ts" generics="TData extends { id: string }">
	import { Input } from '$lib/components/ui/input';
	import { getDataTable } from './context.svelte';

	const dataTable = getDataTable<TData>();

	function handleInput(event: Event) {
		dataTable.setFilterValue((event.currentTarget as HTMLInputElement).value);
	}
</script>

{#if dataTable.filter}
	<Input
		placeholder={dataTable.filterPlaceholder}
		value={dataTable.filterValue}
		oninput={handleInput}
		onchange={handleInput}
		class="max-w-sm"
	/>
{/if}
