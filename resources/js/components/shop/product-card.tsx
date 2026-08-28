import { Link } from '@inertiajs/react';
import { PawPrint } from 'lucide-react';

import { useAddToCart } from '@/hooks/use-add-to-cart';
import { formatGrosze, meatIconSrc, ShopProduct, splitProductName, toneBand } from '@/lib/shop';

export default function ProductCard({ product }: { product: ShopProduct }) {
    const { title, weight } = splitProductName(product.name);
    const band = toneBand[product.tone];
    const onPromo = product.promoPrice !== null;
    const badgeIsPromo = onPromo || product.badge === 'PROMOCJA';
    const meatIcon = meatIconSrc(product.meat);
    const { add, processing, added } = useAddToCart(product.id);

    return (
        <article className="group border-line bg-paper shadow-card flex h-full flex-col overflow-hidden rounded-[10px] border transition-[box-shadow,transform] duration-200 hover:-translate-y-[3px] hover:shadow-[0_2px_6px_rgba(61,50,35,.09),0_14px_34px_rgba(61,50,35,.12)]">
            <div className="bg-cream-100 relative h-[168px] shrink-0">
                {product.image ? (
                    <img src={product.image} alt={product.name} loading="lazy" className="size-full object-cover" />
                ) : meatIcon ? (
                    <img src={meatIcon} alt="" loading="lazy" className="size-full object-contain p-6 opacity-90" />
                ) : (
                    <span className="text-ink-300 grid size-full place-items-center">
                        <PawPrint size={34} strokeWidth={1.2} />
                    </span>
                )}
                {product.badge && (
                    <span
                        className={`tracking-label absolute top-2.5 left-2.5 rounded-full px-3 py-1 text-[10px] uppercase ${
                            badgeIsPromo ? 'bg-terra-600 text-on-accent' : 'bg-ink-900 text-cream-50'
                        }`}
                    >
                        {product.badge}
                    </span>
                )}
                {product.stock === 0 && (
                    <span className="bg-paper/95 tracking-label text-ink-500 absolute right-2.5 bottom-2.5 rounded-full px-3 py-1 text-[10px] uppercase">
                        Brak w magazynie
                    </span>
                )}
            </div>

            {/* Band geometry is fixed (two-line title slot + one-line subline) so every card in a row aligns. */}
            <Link href={route('product', product.slug)} className={`clip-wave-band block px-3 pt-3.5 pb-4 text-center transition-colors ${band.bg}`}>
                <span className="flex min-h-[48px] items-center justify-center">
                    <span className={`font-display tracking-label line-clamp-2 text-[19px] leading-tight font-semibold uppercase ${band.text}`}>
                        {title}
                    </span>
                </span>
                <span className={`tracking-caps mt-1 block truncate text-[10px] uppercase ${band.subtext}`}>
                    {weight ? `${weight} · ${product.categoryName}` : product.categoryName}
                </span>
            </Link>

            <div className="mt-auto px-4 pt-3 pb-4">
                <p className="flex min-h-[28px] items-baseline gap-2 whitespace-nowrap">
                    {onPromo ? (
                        <>
                            <s className="text-ink-500 text-[13px]">{formatGrosze(product.price, false)}</s>
                            <span className="font-display text-terra-600 text-[20px] font-semibold">{formatGrosze(product.promoPrice!)}</span>
                        </>
                    ) : (
                        <span className="font-display text-ink-900 text-[20px] font-semibold">{formatGrosze(product.price)}</span>
                    )}
                </p>
                {product.stock > 0 ? (
                    <button
                        type="button"
                        onClick={() => add(1)}
                        disabled={processing}
                        className="bg-terra-600 tracking-caps text-on-accent mt-2.5 block w-full rounded-full px-4 py-2.5 text-center text-[11px] font-medium whitespace-nowrap uppercase transition-colors hover:bg-[#8f4c34] disabled:opacity-60"
                    >
                        {added ? '✓ Dodano' : 'Do koszyka'}
                    </button>
                ) : (
                    <span className="bg-cream-200 tracking-caps text-ink-500 mt-2.5 block w-full rounded-full px-4 py-2.5 text-center text-[11px] font-medium whitespace-nowrap uppercase">
                        Niedostępne
                    </span>
                )}
            </div>
        </article>
    );
}
