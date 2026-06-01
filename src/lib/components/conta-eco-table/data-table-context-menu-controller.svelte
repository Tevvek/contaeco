<script lang="ts" generics="TData extends { id: string }">
	// DOM event controller for row right-clicks.
	// Context owns the open menu state; this component only detects which rendered row was clicked.
	let {
		active,
		rows,
		onOpen,
		onClose,
		ignoreSelector = '[data-data-table-context-actions-menu]'
	}: {
		active: boolean;
		rows: readonly TData[];
		onOpen: (row: TData, x: number, y: number) => void;
		onClose: () => void;
		ignoreSelector?: string;
	} = $props();

	function getRowAtPoint(x: number, y: number) {
		const rowElement = [...document.querySelectorAll<HTMLElement>('[data-data-table-row-id]')].find(
			(element) => {
				const rect = element.getBoundingClientRect();
				return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
			}
		);
		const rowId = rowElement?.dataset.dataTableRowId;

		return rowId ? (rows.find((row) => row.id === rowId) ?? null) : null;
	}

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

			const row = getRowAtPoint(event.clientX, event.clientY);
			if (row) onOpen(row, event.clientX, event.clientY);
			else onClose();
		}

		window.addEventListener('contextmenu', handleContextMenu, { capture: true });
		return () => window.removeEventListener('contextmenu', handleContextMenu, { capture: true });
	});
</script>
