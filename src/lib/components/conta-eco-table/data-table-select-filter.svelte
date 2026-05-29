<script lang="ts" generics="TData extends { id: string }">
	import { getDataTable } from './context.svelte';

	const dataTable = getDataTable<TData>();

	function handleChange(event: Event, field: Extract<keyof TData, string>) {
		dataTable.setSelectFilterValue(field, (event.currentTarget as HTMLSelectElement).value);
	}
</script>

{#snippet SelectFilterOptions(filter: (typeof dataTable.selectFilters)[number])}
	<option value="">{filter.allLabel ?? 'Todos'}</option>
	{#each filter.options as option (String(option.value))}
		<option value={String(option.value)}>{option.label}</option>
	{/each}
{/snippet}

{#snippet SelectFilter(filter: (typeof dataTable.selectFilters)[number])}
	<select
		class="h-9 w-36 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
		aria-label={filter.label}
		value={dataTable.getSelectFilterValue(filter.field)}
		onchange={(event) => handleChange(event, filter.field)}
	>
		{@render SelectFilterOptions(filter)}
	</select>
{/snippet}

{#each dataTable.selectFilters as filter (filter.field)}
	{@render SelectFilter(filter)}
{/each}
