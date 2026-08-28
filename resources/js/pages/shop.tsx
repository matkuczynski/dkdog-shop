import { Head, Link, router } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import { ReactNode } from 'react';

import ProductCard from '@/components/shop/product-card';
import ShopLayout from '@/layouts/shop-layout';
import { productCountLabel, ShopProduct, toneDot } from '@/lib/shop';

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    products: {
        data: ShopProduct[];
        links: PaginationLink[];
        total: number;
    };
    segments: { name: string; slug: string; children: { name: string; key: string }[] }[];
    filters: { segment: string | null; kategoria: string | null; mieso: string | null; szukaj: string | null; sort: string | null };
    activeMeatLabel: string | null;
}

const pillBase = 'inline-flex items-center gap-2 rounded-full border px-4 py-[7px] text-[13px] transition-colors';
const pillActive = 'border-ink-900 bg-ink-900 text-cream-50';
const pillIdle = 'border-line text-ink-700 hover:border-line-strong';

export default function Shop({ products, segments, filters, activeMeatLabel }: Props) {
    const activeSegment = segments.find((s) => s.slug === filters.segment) ?? null;
    const filterRow = (activeSegment ?? segments.find((s) => s.slug === 'pies') ?? segments[0])?.children ?? [];

    const visit = (next: Partial<Props['filters']>) => {
        const query = { ...filters, ...next };
        router.get(route('shop'), Object.fromEntries(Object.entries(query).filter(([, v]) => v)), { preserveState: true, preserveScroll: true });
    };

    return (
        <>
            <Head title="Sklep">
                <meta
                    name="description"
                    content="Sklep DK DOG — naturalne gryzaki, przysmaki, karmy, suplementy i akcesoria. Prosty skład, polski producent."
                />
            </Head>

            <div className="mx-auto w-full max-w-[1160px] px-6 pt-11 pb-16">
                <nav aria-label="Okruszki" className="tracking-caps text-ink-500 mb-2.5 text-[11px] font-medium uppercase">
                    <Link href={route('home')} className="hover:text-ink-900 text-inherit">
                        DK DOG
                    </Link>
                    {' / '}
                    <span className="text-ink-900">Sklep</span>
                </nav>
                <h1 className="font-display text-ink-900 text-[clamp(34px,4.5vw,44px)] leading-[1.1] font-semibold">Sklep</h1>
                <p className="text-ink-500 mt-2 max-w-[540px] text-pretty">
                    Gryzaki, przysmaki, karmy, suplementy i akcesoria — produkty wybrane świadomie, z myślą o zdrowiu i potrzebach pupila.
                </p>

                <div className="mt-7 flex flex-wrap gap-2.5" role="group" aria-label="Filtruj według zwierzęcia">
                    {segments.map((segment) => {
                        const active = filters.segment === segment.slug;
                        return (
                            <button
                                key={segment.slug}
                                type="button"
                                aria-pressed={active}
                                onClick={() => visit({ segment: active ? null : segment.slug, kategoria: null })}
                                className={`${pillBase} ${active ? pillActive : pillIdle}`}
                            >
                                <span aria-hidden="true" className={`size-2 rounded-full ${toneDot[segment.slug] ?? 'bg-ink-300'}`} />
                                {segment.name}
                            </button>
                        );
                    })}
                </div>

                <div className="border-line mt-4 flex flex-wrap gap-2 border-t pt-4" role="group" aria-label="Filtruj według kategorii">
                    <button
                        type="button"
                        aria-pressed={!filters.kategoria}
                        onClick={() => visit({ kategoria: null })}
                        className={`${pillBase} ${!filters.kategoria ? pillActive : pillIdle}`}
                    >
                        Wszystkie
                    </button>
                    {filterRow.map((child) => {
                        const active = filters.kategoria === child.key;
                        return (
                            <button
                                key={child.key}
                                type="button"
                                aria-pressed={active}
                                onClick={() => visit({ kategoria: active ? null : child.key })}
                                className={`${pillBase} ${active ? pillActive : pillIdle}`}
                            >
                                {child.name}
                            </button>
                        );
                    })}
                </div>

                <div className="border-line mt-5 mb-6 flex flex-wrap items-center justify-between gap-3 border-b pb-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <p className="text-ink-500 text-[13.5px]">{productCountLabel(products.total)}</p>
                        {activeMeatLabel && (
                            <button
                                type="button"
                                onClick={() => visit({ mieso: null })}
                                aria-label={`Usuń filtr mięsa: ${activeMeatLabel}`}
                                className="bg-cream-200 text-ink-700 hover:bg-cream-300 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] transition-colors"
                            >
                                Mięso: {activeMeatLabel}
                                <span aria-hidden="true" className="text-ink-500">
                                    ✕
                                </span>
                            </button>
                        )}
                        {filters.szukaj && (
                            <button
                                type="button"
                                onClick={() => visit({ szukaj: null })}
                                aria-label={`Usuń wyszukiwanie: ${filters.szukaj}`}
                                className="bg-cream-200 text-ink-700 hover:bg-cream-300 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] transition-colors"
                            >
                                Szukasz: „{filters.szukaj}”
                                <span aria-hidden="true" className="text-ink-500">
                                    ✕
                                </span>
                            </button>
                        )}
                    </div>
                    <label className="text-ink-700 relative inline-flex items-center gap-2 text-[13.5px]">
                        <span className="sr-only">Sortowanie</span>
                        <select
                            value={filters.sort ?? ''}
                            onChange={(e) => visit({ sort: e.target.value || null })}
                            className="border-line-input bg-paper text-ink-700 appearance-none rounded-md border py-2.5 pr-9 pl-3.5 text-[13.5px]"
                        >
                            <option value="">Sortowanie: Nowości</option>
                            <option value="cena-rosnaco">Cena: od najniższej</option>
                            <option value="cena-malejaco">Cena: od najwyższej</option>
                        </select>
                        <ChevronDown size={14} aria-hidden="true" className="text-ink-500 pointer-events-none absolute right-3" />
                    </label>
                </div>

                {products.data.length === 0 ? (
                    <div className="py-20 text-center">
                        <h2 className="font-display text-ink-900 text-[26px] font-semibold">Brak produktów w tej kategorii</h2>
                        <p className="text-ink-500 mt-2">Spróbuj zmienić filtry albo zobacz pełną ofertę.</p>
                        <Link
                            href={route('shop')}
                            className="border-line-strong tracking-caps text-ink-900 hover:bg-cream-200 mt-6 inline-flex rounded-full border px-7 py-3 text-xs font-medium uppercase transition-colors"
                        >
                            Wyczyść filtry
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-5">
                        {products.data.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}

                {products.links.length > 3 && (
                    <nav aria-label="Paginacja" className="mt-11 flex flex-wrap items-center justify-center gap-2">
                        {products.links.map((link, index) => {
                            const label = link.label.replace('&laquo; Previous', '‹ Poprzednia').replace('Next &raquo;', 'Następna ›');
                            if (!link.url) {
                                return (
                                    <span key={index} className="text-ink-400 px-3 py-2 text-[13px]">
                                        {label}
                                    </span>
                                );
                            }
                            return (
                                <Link
                                    key={index}
                                    href={link.url}
                                    preserveScroll
                                    aria-current={link.active ? 'page' : undefined}
                                    className={`rounded-full px-3.5 py-2 text-[13px] transition-colors ${
                                        link.active ? 'bg-ink-900 text-cream-50' : 'text-ink-700 hover:bg-cream-200'
                                    }`}
                                >
                                    {label}
                                </Link>
                            );
                        })}
                    </nav>
                )}
            </div>
        </>
    );
}

Shop.layout = (page: ReactNode) => <ShopLayout>{page}</ShopLayout>;
