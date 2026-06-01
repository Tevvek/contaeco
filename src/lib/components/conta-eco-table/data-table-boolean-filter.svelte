<script lang="ts" generics="TData extends { id: string }">
	import SlidersHorizontalIcon from '@lucide/svelte/icons/sliders-horizontal';
	import { buttonVariants } from '$lib/components/ui/button';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import { cn } from '$lib/utils';
	import { getDataTable } from './context.svelte';
	import type { DataTableSelectFilterValue } from './types';
	import { getSelectFilterOptionKey } from './utils';

	const dataTable = getDataTable<TData>();
	let open = $state(false);

	const booleanFilters = $derived(
		dataTable.selectFilters.filter(
			(filter) =>
				filter.options.length === 2 &&
				filter.options.every(({ value }) => typeof value === 'boolean')
		)
	);

	const activeCount = $derived(
		booleanFilters.filter((filter) => dataTable.getSelectFilterValue(filter.field)).length
	);

	function getOptionKey(value: DataTableSelectFilterValue) {
		return getSelectFilterOptionKey(value);
	}

	function isSelected(filter: (typeof booleanFilters)[number], value: string) {
		return dataTable.getSelectFilterValue(filter.field) === value;
	}

	function isAllSelected(filter: (typeof booleanFilters)[number]) {
		return !dataTable.getSelectFilterValue(filter.field);
	}

	function setBooleanFilterValue(filter: (typeof booleanFilters)[number], value: string) {
		dataTable.setSelectFilterValue(filter.field, value);
	}

	function clearBooleanFilter(filter: (typeof booleanFilters)[number]) {
		dataTable.setSelectFilterValue(filter.field, '');
	}

	function clearBooleanFilters() {
		for (const filter of booleanFilters) {
			dataTable.setSelectFilterValue(filter.field, '');
		}
	}
</script>

{#snippet BooleanFilterTrigger()}
	<DropdownMenu.Trigger
		aria-label={activeCount ? `Filtros, ${activeCount} activos` : 'Filtros'}
		class={cn(buttonVariants({ variant: 'outline' }), 'gap-2 px-3')}
	>
		<SlidersHorizontalIcon class="size-4" />
		<span>Filtros</span>
		<span
			aria-hidden="true"
			class={cn(
				'grid h-5 min-w-5 place-items-center rounded-md bg-primary px-1 text-xs font-semibold text-primary-foreground shadow-xs',
				!activeCount && 'hidden'
			)}
		>
			{activeCount}
		</span>
	</DropdownMenu.Trigger>
{/snippet}

{#snippet BooleanFilterButton(label: string, selected: boolean, onclick: () => void)}
	<button
		type="button"
		aria-pressed={selected}
		{onclick}
		class={cn(
			'h-8 rounded-md px-3 text-sm font-medium transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
			selected
				? 'bg-background text-foreground shadow-sm'
				: 'text-muted-foreground hover:text-foreground'
		)}
	>
		{label}
	</button>
{/snippet}

{#snippet BooleanFilterOption(
	filter: (typeof booleanFilters)[number],
	option: (typeof filter.options)[number]
)}
	{@const optionKey = getOptionKey(option.value)}
	{@render BooleanFilterButton(option.label, isSelected(filter, optionKey), () =>
		setBooleanFilterValue(filter, optionKey)
	)}
{/snippet}

{#snippet BooleanFilterGroup(filter: (typeof booleanFilters)[number])}
	<div class="grid grid-cols-[7rem_1fr] items-center gap-3">
		<div class="text-sm font-medium text-foreground">{filter.label}</div>
		<div class="ml-auto inline-flex rounded-lg bg-muted p-1">
			{#each filter.options as option (getOptionKey(option.value))}
				{@render BooleanFilterOption(filter, option)}
			{/each}
			{@render BooleanFilterButton(filter.allLabel ?? 'Todos', isAllSelected(filter), () =>
				clearBooleanFilter(filter)
			)}
		</div>
	</div>
{/snippet}

{#snippet BooleanFilterMenu()}
	<DropdownMenu.Content align="start" sideOffset={10} class="w-[34rem] p-5 shadow-lg">
		<div class="space-y-4">
			{#each booleanFilters as filter (filter.field)}
				{@render BooleanFilterGroup(filter)}
			{/each}
		</div>
		<div class="mt-5 flex justify-center border-t pt-4">
			<DropdownMenu.Item
				closeOnSelect={false}
				disabled={activeCount === 0}
				onSelect={clearBooleanFilters}
				class="h-9 rounded-md border px-3 text-sm text-foreground data-disabled:text-muted-foreground data-disabled:opacity-40"
			>
				Limpiar filtros
			</DropdownMenu.Item>
		</div>
	</DropdownMenu.Content>
{/snippet}

{#if booleanFilters.length}
	<DropdownMenu.Root bind:open>
		{@render BooleanFilterTrigger()}
		{@render BooleanFilterMenu()}
	</DropdownMenu.Root>
{/if}
