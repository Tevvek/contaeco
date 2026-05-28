<script lang="ts" generics="TData extends { id: string }">
	import { Skeleton } from '$lib/components/ui/skeleton';
	import * as Table from '$lib/components/ui/table';
	import { getDataTable } from './context.svelte';

	const dataTable = getDataTable<TData>();
	const skeletonRows = $derived(
		Array.from({ length: dataTable.skeletonRowCount }, (_, index) => index)
	);
	const skeletonColumns = $derived(
		Array.from({ length: dataTable.skeletonColumnCount }, (_, index) => index)
	);
</script>

{#each skeletonRows as row (row)}
	<Table.Row class="h-[49px]">
		{#each skeletonColumns as column (column)}
			<Table.Cell class="h-[49px]">
				<Skeleton class={column === 0 ? 'h-4 w-8' : 'h-4 w-full max-w-40'} />
			</Table.Cell>
		{/each}
	</Table.Row>
{/each}
