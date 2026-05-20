import { createContext } from 'svelte';
import type { ClientColumnKey } from '$lib/clients.constants';

export type ClientListClient = {
	id: string;
	type: 'company' | 'self_employed' | 'individual';
	displayName: string;
	legalName: string;
	taxId: string | null;
	email: string | null;
	isActive: boolean;
	canBeDeleted: boolean;
	[key: string]: unknown;
};

export type ClientListPagination = {
	total: number;
	page: number;
	perPage: number;
	pageCount: number;
};

export type ClientListSearchParams = {
	buscar: string;
	tipo: string;
	estado: string;
	pagina: number;
	porPagina: number;
};

export type ClientContextMenuState = {
	client: ClientListClient;
	x: number;
	y: number;
};

export type ClientActionPending = 'delete' | 'archive' | 'reactivate' | null;

export type ClientListContext = {
	get clients(): ClientListClient[];
	get tableRows(): ClientListClient[];
	get visibleColumns(): ClientColumnKey[];
	get visible(): Record<string, boolean>;
	get columnsOpen(): boolean;
	set columnsOpen(value: boolean);
	get hoveredRowId(): string | null;
	set hoveredRowId(value: string | null);
	get hoveredActionsRowId(): string | null;
	set hoveredActionsRowId(value: string | null);
	get actionMenuClientId(): string | null;
	get contextMenu(): ClientContextMenuState | null;
	get pagination(): ClientListPagination;
	get uiParams(): ClientListSearchParams;
	get pendingDelete(): ClientListClient | null;
	set pendingDelete(value: ClientListClient | null);
	get pendingArchive(): ClientListClient | null;
	set pendingArchive(value: ClientListClient | null);
	get actionPending(): ClientActionPending;
	set actionPending(value: ClientActionPending);
	get archiveActionLabel(): string;
	setParam<Key extends keyof ClientListSearchParams>(key: Key, value: ClientListSearchParams[Key]): void;
	resetPage(): void;
	isRequiredColumn(key: ClientColumnKey): boolean;
	toggleColumn(key: ClientColumnKey, checked: boolean): Promise<void>;
	formatValue(client: ClientListClient, key: string): unknown;
	openActionMenu(clientId: string): void;
	closeActionMenu(clientId: string): void;
	openContextMenu(client: ClientListClient, event: MouseEvent): void;
	openContextMenuAt(client: ClientListClient, x: number, y: number): void;
	closeMenus(): void;
	viewClient(client: ClientListClient): void;
	editClient(client: ClientListClient): void;
	confirmDelete(): Promise<void>;
	confirmArchive(): Promise<void>;
	confirmReactivate(): Promise<void>;
	confirmArchiveOrReactivate(): Promise<void>;
};

export const [getClientListContext, setClientListContext] = createContext<ClientListContext>();
