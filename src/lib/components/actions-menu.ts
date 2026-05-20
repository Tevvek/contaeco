export type ActionMenuItem = {
	type?: 'item';
	label: string;
	disabled?: boolean;
	variant?: 'default' | 'destructive';
	onSelect?: () => void;
};

export type ActionMenuSeparator = {
	type: 'separator';
};

export type ActionMenuEntry = ActionMenuItem | ActionMenuSeparator;
