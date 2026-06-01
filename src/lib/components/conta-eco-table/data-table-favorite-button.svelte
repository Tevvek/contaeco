<script lang="ts" generics="TData extends { id: string }">
	import { Star } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { getDataTable } from './context.svelte';

	type Props = {
		row: TData;
	};

	let { row }: Props = $props();
	const dataTable = getDataTable<TData>();
	const isFavorite = $derived(dataTable.getFavoriteValue(row));

	async function toggleFavorite() {
		await dataTable.toggleFavorite(row);
	}
</script>

<Button
	variant="ghost"
	size="icon-sm"
	class="cursor-pointer hover:bg-transparent dark:hover:bg-transparent"
	aria-label={isFavorite ? dataTable.favoriteRemoveLabel : dataTable.favoriteAddLabel}
	onclick={toggleFavorite}
>
	<Star
		class={['size-4', isFavorite && 'text-primary']}
		fill={isFavorite ? 'currentColor' : 'none'}
	/>
</Button>
