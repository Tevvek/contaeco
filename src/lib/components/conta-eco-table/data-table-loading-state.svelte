<script lang="ts" generics="TData extends { id: string }">
	import { getDataTable } from './context.svelte';

	const dataTable = getDataTable<TData>();
</script>

<div role="status" aria-live="polite">
	<div class="h-1 overflow-hidden bg-primary/15">
		<div class="data-table-loading-bar h-full w-1/3 rounded-full bg-primary"></div>
	</div>
	<div
		class="grid place-items-center px-4 text-sm text-muted-foreground"
		style={`min-height: ${dataTable.loadingTableMinHeight}px`}
	>
		{dataTable.loadingMessage}
	</div>
</div>

<style>
	.data-table-loading-bar {
		animation: data-table-loading-bar 1.2s ease-in-out infinite;
	}

	@keyframes data-table-loading-bar {
		0% {
			transform: translateX(-100%);
		}

		100% {
			transform: translateX(300%);
		}
	}
</style>
