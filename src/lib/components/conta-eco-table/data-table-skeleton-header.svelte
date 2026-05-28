<script lang="ts" generics="TData extends { id: string }">
	import { Skeleton } from '$lib/components/ui/skeleton';
	import * as Table from '$lib/components/ui/table';
	import { getDataTable } from './context.svelte';

	const dataTable = getDataTable<TData>();
	const skeletonColumns = $derived(
		Array.from({ length: dataTable.skeletonColumnCount }, (_, index) => index)
	);
</script>

<Table.Header>
	<Table.Row>
		{#each skeletonColumns as column (column)}
			<Table.Head scope="col">
				{#if column > 0}
					<Skeleton class="h-4 w-24" />
				{/if}
			</Table.Head>
		{/each}
	</Table.Row>
</Table.Header>
