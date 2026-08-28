export interface ShopNavItem {
    label: string;
    href: string;
    /** URL prefix that marks this item active; anchors stay inactive. */
    activePrefix?: string;
}

export const shopNavItems: ShopNavItem[] = [
    { label: 'Sklep', href: '/sklep', activePrefix: '/sklep' },
    { label: 'Hit tygodnia', href: '/#hit' },
    { label: 'O nas', href: '/#o-nas' },
    { label: 'Kontakt', href: '/kontakt', activePrefix: '/kontakt' },
];
