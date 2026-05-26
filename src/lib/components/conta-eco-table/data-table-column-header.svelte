<script lang="ts" generics="TData, TValue">
	import { ArrowDown, ArrowUp, ArrowUpDown } from '@lucide/svelte';
	import { FlexRender } from '$lib/components/ui/data-table';
	import { Button } from '$lib/components/ui/button';
	import type { Header } from '@tanstack/table-core';

	type Props = {
		header: Header<TData, TValue>;
	};

	let { header }: Props = $props();
	const sorted = $derived(header.column.getIsSorted());
</script>

{#if header.column.getCanSort()}
	<Button
		variant="ghost"
		size="sm"
		class="-ms-2 h-8 data-[state=open]:bg-accent"
		onclick={header.column.getToggleSortingHandler()}
	>
		<FlexRender content={header.column.columnDef.header} context={header.getContext()} />
		{#if sorted === 'asc'}
			<ArrowUp class="ms-2 size-4" />
		{:else if sorted === 'desc'}
			<ArrowDown class="ms-2 size-4" />
		{:else}
			<ArrowUpDown class="ms-2 size-4" />
		{/if}
	</Button>
{:else}
	<FlexRender content={header.column.columnDef.header} context={header.getContext()} />
{/if}
