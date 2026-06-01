<script lang="ts">
	import type { Snippet } from 'svelte';

	let { x, y, children }: { x: number; y: number; children?: Snippet } = $props();
</script>

<div
	data-data-table-context-actions-menu
	class="fixed z-60 max-h-[calc(100vh-1rem)] w-56 overflow-auto rounded-md bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10"
	style={`left: ${x}px; top: ${y}px;`}
	role="menu"
	tabindex="-1"
	oncontextmenu={(event) => event.preventDefault()}
>
	{@render children?.()}
</div>
