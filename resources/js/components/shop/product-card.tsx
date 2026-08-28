import { Link } from '@inertiajs/react';
import { PawPrint } from 'lucide-react';

import { formatGrosze, meatIconSrc, ShopProduct, splitProductName, toneBand } from '@/lib/shop';

export default function ProductCard({ product }: { product: ShopProduct }) {
    const { title, weight } = splitProductName(product.name);
    const band = toneBand[product.tone];
    const onPromo = product.promoPrice !== null;
    const badgeIsPromo = onPromo || product.badge === 'PROMOCJA';
    const meatIcon = meatIconSrc(product.meat);

    return (
        <article className="group border-line bg-paper shadow-card overflow-hidden rounded-[10px] border transition-[box-shadow,transform] duration-200 hover:-translate-y-[3px] hover:shadow-[0_2px_6px_rgba(61,50,35,.09),0_14px_34px_rgba(61,50,35,.12)]">
            <div className="bg-cream-100 relative h-[168px]">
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

            <Link href={route('product', product.slug)} className={`clip-wave-band block px-3 pt-3.5 pb-4 text-center transition-colors ${band.bg}`}>
                <span className={`font-display tracking-label block text-[19px] leading-tight font-semibold uppercase ${band.text}`}>{title}</span>
                <span className={`tracking-caps mt-1 block text-[10px] uppercase ${band.subtext}`}>
                    {weight ? `${weight} · ${product.categoryName}` : product.categoryName}
                </span>
            </Link>

            <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-3.5">
                {onPromo ? (
                    <span className="flex items-baseline gap-2 whitespace-nowrap">
                        <s className="text-ink-500 text-[13px]">{formatGrosze(product.price, false)}</s>
                        <span className="font-display text-terra-600 text-[20px] font-semibold">{formatGrosze(product.promoPrice!)}</span>
                    </span>
                ) : (
                    <span className="font-display text-ink-900 text-[20px] font-semibold whitespace-nowrap">{formatGrosze(product.price)}</span>
                )}
                {/* Quick-add posts to the cart from Unit 9 on; until then it deep-links to the product. */}
                <Link
                    href={route('product', product.slug)}
                    className="bg-terra-600 tracking-caps text-on-accent rounded-full px-4.5 py-2.5 text-[11px] font-medium uppercase transition-colors hover:bg-[#8f4c34]"
                >
                    Do koszyka
                </Link>
            </div>
        </article>
    );
}
