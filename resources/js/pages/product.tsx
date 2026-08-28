import { Head, Link } from '@inertiajs/react';
import { FlaskConical, Leaf, PawPrint, Truck, Wind } from 'lucide-react';
import { ReactNode, useState } from 'react';

import ProductCard from '@/components/shop/product-card';
import QtyStepper from '@/components/shop/qty-stepper';
import ShopLayout from '@/layouts/shop-layout';
import { formatGrosze, ShopProduct, splitProductName, Tone, toneBand, toneChip } from '@/lib/shop';

interface ProductDescription {
    opis?: string | null;
    sklad?: string | null;
    sklad_analityczny?: Record<string, string> | null;
    karmienie?: string | null;
    przechowywanie?: string | null;
}

interface Props {
    product: {
        id: number;
        name: string;
        slug: string;
        price: number;
        promoPrice: number | null;
        tone: Tone;
        badge: string | null;
        stock: number;
        description: ProductDescription | null;
        pricePer100g: string | null;
        meat: { value: string; label: string } | null;
        category: {
            name: string;
            key: string;
            segment: { name: string; slug: string } | null;
        };
        images: { main: string | null; thumbs: string[] };
    };
    similar: ShopProduct[];
}

const benefits = [
    { icon: Leaf, label: ['100%', 'Naturalne'] },
    { icon: Wind, label: ['Suszone', 'Powietrznie'] },
    { icon: FlaskConical, label: ['Bez', 'Konserwantów'] },
];

export default function ProductPage({ product, similar }: Props) {
    const [qty, setQty] = useState(1);
    const { title, weight } = splitProductName(product.name);
    const band = toneBand[product.tone];
    const description = product.description ?? {};
    const analytical = description.sklad_analityczny ? Object.entries(description.sklad_analityczny) : [];
    const inStock = product.stock > 0;
    const onPromo = product.promoPrice !== null;

    return (
        <>
            <Head title={product.name}>
                <meta
                    name="description"
                    content={`${product.name} — naturalny produkt DK DOG. ${description.sklad ? `Skład: ${description.sklad}.` : ''} Polski producent, darmowa dostawa od 149 zł.`}
                />
            </Head>

            <div className="mx-auto w-full max-w-[1160px] px-6 pt-10 pb-16">
                <nav aria-label="Okruszki" className="tracking-caps text-ink-500 mb-6 text-[11px] leading-8 font-medium uppercase">
                    <Link href={route('home')} className="hover:text-ink-900 text-inherit">
                        Strona główna
                    </Link>
                    {product.category.segment && (
                        <>
                            {' / '}
                            <Link href={route('shop', { segment: product.category.segment.slug })} className="hover:text-ink-900 text-inherit">
                                {product.category.segment.name}
                            </Link>
                        </>
                    )}
                    {' / '}
                    <Link
                        href={route('shop', {
                            segment: product.category.segment?.slug,
                            kategoria: product.category.key,
                        })}
                        className="hover:text-ink-900 text-inherit"
                    >
                        {product.category.name}
                    </Link>
                    {' / '}
                    <span className="text-ink-900">{product.name}</span>
                </nav>

                <div className="grid items-start gap-9 lg:grid-cols-2 lg:gap-14">
                    <div>
                        <div className="border-line bg-paper shadow-card overflow-hidden rounded-2xl border">
                            <div className="bg-cream-100 h-[clamp(300px,34vw,400px)]">
                                {product.images.main ? (
                                    <img src={product.images.main} alt={product.name} className="size-full object-cover" />
                                ) : (
                                    <span className="text-ink-300 grid size-full place-items-center">
                                        <PawPrint size={56} strokeWidth={1.2} />
                                    </span>
                                )}
                            </div>
                            <div className={`clip-wave-band px-4 pt-5 pb-6 text-center ${band.bg.split(' ')[0]}`}>
                                <p className={`font-display tracking-label text-[26px] leading-tight font-semibold uppercase ${band.text}`}>
                                    {title}
                                </p>
                                <p className={`tracking-caps mt-1 text-[10px] uppercase ${band.subtext}`}>
                                    {weight ? `${weight} · ${product.category.name}` : product.category.name}
                                </p>
                            </div>
                        </div>
                        {product.images.thumbs.length > 1 && (
                            <div className="mt-3 grid grid-cols-3 gap-3">
                                {product.images.thumbs.slice(0, 3).map((thumb, index) => (
                                    <div key={index} className="border-line bg-cream-100 h-[92px] overflow-hidden rounded-[10px] border">
                                        <img src={thumb} alt={`${product.name} — ujęcie ${index + 2}`} className="size-full object-cover" />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div>
                        <div className="mb-3.5 flex flex-wrap gap-2">
                            <span className="bg-cream-200 tracking-caps text-ink-700 rounded-full px-3.5 py-[5px] text-[10.5px] font-medium uppercase">
                                {product.category.name}
                            </span>
                            {product.meat && (
                                <Link
                                    href={route('shop', { mieso: product.meat.value })}
                                    className={`tracking-caps text-ink-700 hover:text-ink-900 rounded-full px-3.5 py-[5px] text-[10.5px] font-medium uppercase ${toneChip[product.tone]}`}
                                >
                                    {product.meat.label}
                                </Link>
                            )}
                            {product.badge && (
                                <span className="bg-ink-900 tracking-caps text-cream-50 rounded-full px-3.5 py-[5px] text-[10.5px] font-medium uppercase">
                                    {product.badge}
                                </span>
                            )}
                        </div>

                        <h1 className="font-display text-ink-900 text-[clamp(32px,4vw,42px)] leading-[1.12] font-semibold">{product.name}</h1>

                        <p className="mt-4 mb-1 flex items-baseline gap-3">
                            {onPromo && <s className="text-ink-500 text-[17px]">{formatGrosze(product.price)}</s>}
                            <span className={`font-display text-[32px] font-semibold ${onPromo ? 'text-terra-600' : 'text-ink-900'}`}>
                                {formatGrosze(onPromo ? product.promoPrice! : product.price)}
                            </span>
                        </p>
                        <p className="text-ink-500 text-[13.5px]">{[weight, product.pricePer100g, 'zawiera VAT'].filter(Boolean).join(' · ')}</p>

                        {description.opis && <p className="text-ink-700 mt-5 text-pretty">{description.opis}</p>}

                        <div className="mt-7 flex flex-wrap items-center gap-3.5">
                            <QtyStepper value={qty} onChange={setQty} max={Math.max(1, product.stock)} />
                            {/* Wired to the cart endpoint in Unit 9. */}
                            <button
                                type="button"
                                disabled
                                title="Koszyk będzie dostępny wkrótce"
                                className="bg-terra-600 tracking-caps text-on-accent inline-flex items-center gap-2 rounded-full px-[34px] py-[15px] text-[13px] font-medium uppercase opacity-60"
                            >
                                {inStock ? 'Do koszyka' : 'Brak w magazynie'}
                            </button>
                        </div>

                        <p className="text-sage-600 mt-5 flex items-center gap-2.5 text-[13.5px]">
                            <Truck size={18} strokeWidth={1.5} />
                            Wysyłka w 24 h · darmowa dostawa od 149 zł
                        </p>

                        {description.sklad && (
                            <div className="border-line mt-6 border-t pt-5">
                                <p className="tracking-caps text-ink-500 mb-2 text-[11px] font-medium uppercase">Skład</p>
                                <p className="font-display text-ink-900 text-[22px] font-semibold">{description.sklad}</p>
                            </div>
                        )}

                        {analytical.length > 0 && (
                            <dl className="border-line bg-paper mt-5 grid grid-cols-2 items-center gap-y-4 rounded-[10px] border px-2 py-4 sm:flex sm:justify-around">
                                {analytical.map(([label, value], index) => (
                                    <div key={label} className={`text-center ${index > 0 ? 'sm:border-line sm:border-l sm:pl-6' : ''}`}>
                                        <dd className="font-display text-ink-900 text-[21px] font-semibold">{value}%</dd>
                                        <dt className="text-ink-500 mt-0.5 text-[9.5px] tracking-[.18em] uppercase">{label}</dt>
                                    </div>
                                ))}
                            </dl>
                        )}
                    </div>
                </div>

                {(description.karmienie || description.przechowywanie) && (
                    <div className="mt-14 grid gap-5 md:grid-cols-2">
                        {description.karmienie && (
                            <section className="border-line bg-paper rounded-[10px] border px-6 py-6">
                                <h2 className="font-display text-ink-900 text-[21px] font-semibold">Sposób karmienia</h2>
                                <p className="text-ink-500 mt-2.5 text-[14px] text-pretty">{description.karmienie}</p>
                            </section>
                        )}
                        {description.przechowywanie && (
                            <section className="border-line bg-paper rounded-[10px] border px-6 py-6">
                                <h2 className="font-display text-ink-900 text-[21px] font-semibold">Sposób przechowywania</h2>
                                <p className="text-ink-500 mt-2.5 text-[14px] text-pretty">{description.przechowywanie}</p>
                            </section>
                        )}
                    </div>
                )}

                {similar.length > 0 && (
                    <section className="border-line mt-16 border-t pt-11">
                        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2.5">
                            <h2 className="font-display text-ink-900 text-[30px] font-semibold">Podobne produkty</h2>
                            <Link href={route('shop')} className="tracking-caps text-xs font-medium text-slate-600 uppercase hover:text-slate-500">
                                Wszystkie produkty →
                            </Link>
                        </div>
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-5">
                            {similar.map((item) => (
                                <ProductCard key={item.id} product={item} />
                            ))}
                        </div>
                    </section>
                )}

                <div className="border-line mt-16 border-t pt-10">
                    <div className="mx-auto grid max-w-[460px] grid-cols-[1fr_1px_1fr_1px_1fr] items-center">
                        {benefits.map(({ icon: Icon, label }, index) => (
                            <div key={label.join()} className="contents">
                                {index > 0 && <span aria-hidden="true" className="bg-line-strong h-11" />}
                                <div className="text-ink-500 flex flex-col items-center gap-2">
                                    <Icon size={20} strokeWidth={1.5} />
                                    <p className="tracking-caps text-center text-[10.5px] leading-[1.7] uppercase">
                                        {label[0]}
                                        <br />
                                        {label[1]}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}

ProductPage.layout = (page: ReactNode) => <ShopLayout>{page}</ShopLayout>;
