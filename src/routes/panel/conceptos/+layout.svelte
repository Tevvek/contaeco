<script module lang="ts">
	import { defineBreadcrumb } from '$lib/breadcrumb';

	export const breadcrumb = defineBreadcrumb({ label: 'Conceptos', href: '/panel/conceptos' });
</script>

<script lang="ts">
	let { children } = $props();
</script>

{@render children()}
