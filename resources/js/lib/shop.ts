export type Tone = 'rose' | 'slate' | 'sage' | 'powder' | 'terra' | 'ochre';

export interface ShopProduct {
    id: number;
    name: string;
    slug: string;
    /** grosze */
    price: number;
    /** grosze */
    promoPrice: number | null;
    tone: Tone;
    meat: string | null;
    badge: string | null;
    stock: number;
    categoryName: string;
    image: string | null;
}

export interface CartLine {
    product: ShopProduct & { meatLabel: string | null };
    qty: number;
    /** grosze */
    unitPrice: number;
    /** grosze */
    lineTotal: number;
}

export interface CartPayload {
    items: CartLine[];
    count: number;
    subtotal: number;
    shippingMethod: string;
    shippingCost: number;
    freeShipping: boolean;
    freeShippingThreshold: number;
    missingToFree: number;
    progressPct: number;
    total: number;
    dropped: string[];
}

/** Meats that have a brand line-art icon in public/images/meat/. */
export const MEAT_ICONS = new Set(['wolowina', 'jagniecina', 'krolik', 'drob', 'kaczka', 'konina', 'ryba', 'wieprzowina', 'wielblad']);

export function meatIconSrc(meat: string | null): string | null {
    return meat && MEAT_ICONS.has(meat) ? `/images/meat/${meat}.png` : null;
}

/** Formats an amount in grosze (PLN minor units) as "40,00 zł". Mirror of Product::formatPrice() — keep in sync. */
export function formatPrice(amount: number, withSuffix = true): string {
    const zl = Math.trunc(amount / 100);
    const gr = Math.abs(amount % 100)
        .toString()
        .padStart(2, '0');
    return `${zl.toLocaleString('pl-PL')},${gr}${withSuffix ? ' zł' : ''}`;
}

/** "Żwacz Wołowy 500g" → { title: "Żwacz Wołowy", weight: "500 g" } */
export function splitProductName(name: string): { title: string; weight: string | null } {
    const match = name.trim().match(/^(.*?)\s+(\d+(?:[.,]\d+)?\s*(?:g|kg|cm))$/i);
    if (!match) {
        return { title: name, weight: null };
    }
    return { title: match[1], weight: match[2].replace(/(\d)(g|kg|cm)$/i, '$1 $2') };
}

/** Polish plural for products: 1 produkt / 2 produkty / 5 produktów */
export function productCountLabel(count: number): string {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (count === 1) return '1 produkt';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} produkty`;
    return `${count} produktów`;
}

/**
 * WCAG-safe text/background pairings per tone band.
 * Light tones carry ink-900 text; slate carries cream; terra bands use terra-600.
 */
export const toneBand: Record<Tone, { bg: string; text: string; subtext: string }> = {
    rose: { bg: 'bg-rose-500 group-hover:bg-rose-600', text: 'text-ink-900', subtext: 'text-ink-900/75' },
    sage: { bg: 'bg-sage-500 group-hover:bg-sage-600', text: 'text-ink-900', subtext: 'text-ink-900/75' },
    powder: { bg: 'bg-powder-500 group-hover:bg-powder-600', text: 'text-ink-900', subtext: 'text-ink-900/75' },
    ochre: { bg: 'bg-ochre-500 group-hover:bg-ochre-600', text: 'text-ink-900', subtext: 'text-ink-900/75' },
    slate: { bg: 'bg-slate-500 group-hover:bg-slate-600', text: 'text-on-accent', subtext: 'text-on-accent/90' },
    terra: { bg: 'bg-terra-600 group-hover:bg-[#8f4c34]', text: 'text-on-accent', subtext: 'text-on-accent/90' },
};

/** Soft tint chip background per tone (labels/chips on the product page). */
export const toneChip: Record<Tone, string> = {
    rose: 'bg-rose-100',
    sage: 'bg-sage-100',
    powder: 'bg-powder-100',
    ochre: 'bg-ochre-100',
    slate: 'bg-slate-100',
    terra: 'bg-terra-100',
};

/** Home kafle band styling per segment (canvas: Pies terra, Kot slate, Koń ochre, Człowiek sage) with AA-safe text. */
export const segmentBand: Record<string, { bg: string; text: string; subtext: string }> = {
    pies: { bg: 'bg-terra-600 hover:bg-[#8f4c34]', text: 'text-on-accent', subtext: 'text-on-accent/90' },
    kot: { bg: 'bg-slate-500 hover:bg-slate-600', text: 'text-on-accent', subtext: 'text-on-accent/90' },
    kon: { bg: 'bg-ochre-500 hover:bg-ochre-600', text: 'text-ink-900', subtext: 'text-ink-900/75' },
    czlowiek: { bg: 'bg-sage-500 hover:bg-sage-600', text: 'text-ink-900', subtext: 'text-ink-900/75' },
};

/** Polish plural for categories: 1 kategoria / 3 kategorie / 6 kategorii */
export function categoryCountLabel(count: number): string {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (count === 1) return '1 kategoria';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} kategorie`;
    return `${count} kategorii`;
}

export const toneDot: Record<string, string> = {
    pies: 'bg-terra-500',
    kot: 'bg-slate-500',
    kon: 'bg-ochre-500',
    czlowiek: 'bg-sage-500',
};
