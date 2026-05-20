<script lang="ts">
	let {
		active,
		getItemAtPoint,
		onOpen,
		onClose,
		ignoreSelector = '[data-context-actions-menu]'
	}: {
		active: boolean;
		getItemAtPoint: (x: number, y: number) => unknown | null;
		onOpen: (item: unknown, x: number, y: number) => void;
		onClose: () => void;
		ignoreSelector?: string;
	} = $props();

	$effect(() => {
		if (!active) return;

		function handleContextMenu(event: MouseEvent) {
			const target = event.target instanceof HTMLElement ? event.target : null;
			if (target?.closest(ignoreSelector)) {
				event.preventDefault();
				return;
			}

			event.preventDefault();
			event.stopPropagation();
			const item = getItemAtPoint(event.clientX, event.clientY);
			if (item) onOpen(item, event.clientX, event.clientY);
			else onClose();
		}

		window.addEventListener('contextmenu', handleContextMenu, { capture: true });
		return () => window.removeEventListener('contextmenu', handleContextMenu, { capture: true });
	});
</script>
