<script lang="ts">
	import BriefcaseIcon from "@tabler/icons-svelte/icons/briefcase";
	import FileInvoiceIcon from "@tabler/icons-svelte/icons/file-invoice";
	import logoHorizontal from "$lib/assets/logo-horizontal.svg";
	import CirclePlusFilledIcon from "@tabler/icons-svelte/icons/circle-plus-filled";
	import DashboardIcon from "@tabler/icons-svelte/icons/dashboard";
	import ReceiptIcon from "@tabler/icons-svelte/icons/receipt-2";
	import SettingsIcon from "@tabler/icons-svelte/icons/settings";
	import ToolsIcon from "@tabler/icons-svelte/icons/tools";
	import UsersIcon from "@tabler/icons-svelte/icons/users";
	import NavMain from "./nav-main.svelte";
	import NavSecondary from "./nav-secondary.svelte";
	import * as Sidebar from "$lib/components/ui/sidebar/index.js";
	import type { ComponentProps } from "svelte";

	const data = {
		navMain: [
			{
				title: "Panel",
				url: "/panel/principal",
				icon: DashboardIcon,
			},
			{
				title: "Presupuestos",
				url: "/panel/presupuestos",
				icon: FileInvoiceIcon,
			},
			{
				title: "Facturas",
				url: "/panel/facturas",
				icon: ReceiptIcon,
			},
			{
				title: "Clientes",
				url: "/panel/clientes",
				icon: UsersIcon,
			},
			{
				title: "Servicios",
				url: "/panel/servicios",
				icon: ToolsIcon,
			},
		],
		navSecondary: [
			{
				title: "Ajustes",
				url: "/panel/ajustes",
				icon: SettingsIcon,
			},
		],
	};

	let { ...restProps }: ComponentProps<typeof Sidebar.Root> = $props();
</script>

<Sidebar.Root collapsible="offcanvas" {...restProps}>
	<Sidebar.Header>
		<a href="/panel" class="flex h-12 cursor-pointer items-center justify-center p-2" aria-label="Ir al panel principal">
			<img src={logoHorizontal} alt="ContaECO" class="h-7 w-auto" />
		</a>
	</Sidebar.Header>
	<Sidebar.Content>
		<Sidebar.Group>
			<Sidebar.GroupContent>
				<Sidebar.Menu>
					<Sidebar.MenuItem>
						<Sidebar.MenuButton
							class="bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground min-w-8 duration-200 ease-linear"
							tooltipContent="Crear factura"
						>
							{#snippet child({ props })}
								<a href="/panel/facturas/nueva" {...props}>
									<CirclePlusFilledIcon />
									<span>Crear factura</span>
								</a>
							{/snippet}
						</Sidebar.MenuButton>
					</Sidebar.MenuItem>
				</Sidebar.Menu>
			</Sidebar.GroupContent>
		</Sidebar.Group>
		<NavMain items={data.navMain} />
		<NavSecondary items={data.navSecondary} class="mt-auto" />
	</Sidebar.Content>
</Sidebar.Root>
