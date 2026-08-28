import { Head, Link } from '@inertiajs/react';
import { PawPrint } from 'lucide-react';
import { ReactNode } from 'react';

import BenefitRow from '@/components/shop/benefit-row';
import ProductCard from '@/components/shop/product-card';
import ShopLayout from '@/layouts/shop-layout';
import { categoryCountLabel, formatGrosze, meatIconSrc, segmentBand, ShopProduct, splitProductName } from '@/lib/shop';

interface Props {
    bestsellers: ShopProduct[];
    hits: ShopProduct[];
    segments: { name: string; slug: string; childrenCount: number }[];
    meats: { value: string; label: string }[];
}

export default function Home({ bestsellers, hits, segments, meats }: Props) {
    const meatTiles = meats.filter((meat) => meatIconSrc(meat.value) !== null);

    return (
        <>
            <Head title="DK DOG — Świat gryzaków i przysmaków">
                <meta
                    name="description"
                    content="Naturalne gryzaki i przysmaki dla psów od polskiego producenta. Prosty skład, ogromny wybór — wybieraj świadomie z DK DOG."
                />
            </Head>

            {/* Hero + kafle */}
            <section className="border-line bg-cream-100 border-b">
                <div className="mx-auto max-w-[1160px] px-6 pt-15 pb-16 text-center">
                    <p className="tracking-caps text-ink-500 text-xs font-medium uppercase">Naturalne gryzaki i przysmaki dla psów</p>
                    <h1 className="font-display text-ink-900 mx-auto mt-4.5 max-w-[640px] text-[clamp(38px,6vw,62px)] leading-[1.08] font-semibold text-balance">
                        Świat Gryzaków i{' '}Przysmaków
                    </h1>
                    <p className="text-ink-500 mx-auto mt-4.5 max-w-[520px] text-[17px] text-pretty">
                        Jesteśmy polskim producentem naturalnych gryzaków i przysmaków. W swojej ofercie mamy produkty dla psa, kota i konia.
                    </p>

                    <h2 className="font-display text-ink-900 mt-11 mb-5 text-[24px] font-medium">Dla kogo dziś wybierasz?</h2>
                    <div className="grid grid-cols-2 gap-4 text-left md:grid-cols-4 md:gap-5">
                        {segments.map((segment) => {
                            const band = segmentBand[segment.slug] ?? segmentBand.pies;
                            return (
                                <div
                                    key={segment.slug}
                                    className="border-line bg-paper shadow-card overflow-hidden rounded-2xl border transition-[box-shadow,transform] duration-200 hover:-translate-y-[3px] hover:shadow-[0_2px_6px_rgba(61,50,35,.09),0_14px_34px_rgba(61,50,35,.12)]"
                                >
                                    {/* Segment photos arrive with client assets; uniform paw placeholder until then. */}
                                    <div className="bg-cream-100 text-ink-300 grid h-[130px] place-items-center md:h-[160px]">
                                        <PawPrint size={34} strokeWidth={1.2} />
                                    </div>
                                    <Link
                                        href={route('shop', { segment: segment.slug })}
                                        className={`clip-wave-band block px-3 pt-4 pb-4.5 text-center transition-colors ${band.bg}`}
                                    >
                                        <span className={`font-display tracking-label block text-[22px] font-semibold uppercase ${band.text}`}>
                                            {segment.name}
                                        </span>
                                        <span className={`tracking-caps mt-1 block text-[9.5px] uppercase ${band.subtext}`}>
                                            {categoryCountLabel(segment.childrenCount)}
                                        </span>
                                    </Link>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Benefit row */}
            <section className="border-line border-b px-6 py-11">
                <BenefitRow className="max-w-[560px]" />
            </section>

            {/* Psie Bestsellery */}
            <section className="mx-auto w-full max-w-[1160px] px-6 pt-15">
                <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2.5">
                    <h2 className="font-display text-ink-900 text-[34px] font-semibold">Psie Bestsellery</h2>
                    <Link href={route('shop')} className="tracking-caps text-xs font-medium text-slate-600 uppercase hover:text-slate-500">
                        Wszystkie produkty →
                    </Link>
                </div>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-5">
                    {bestsellers.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </section>

            {/* Hit tygodnia band */}
            {hits.length > 0 && (
                <section id="hit" className="mx-auto w-full max-w-[1160px] px-6 pt-16">
                    <div className="clip-wave-top text-on-accent rounded-2xl bg-slate-500 px-6 pt-12 pb-11 md:px-14">
                        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2.5">
                            <div>
                                <p className="tracking-caps mb-2 text-[11px] font-medium uppercase opacity-80">Hit tygodnia</p>
                                <h2 className="font-display text-[30px] font-medium">W tym tygodniu taniej</h2>
                            </div>
                            <Link
                                href={route('shop')}
                                className="tracking-caps text-on-accent text-xs font-medium uppercase underline-offset-3 hover:underline"
                            >
                                Zobacz wszystkie →
                            </Link>
                        </div>
                        <div className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3.5">
                            {hits.map((hit) => {
                                const { title, weight } = splitProductName(hit.name);
                                return (
                                    <Link
                                        key={hit.id}
                                        href={route('product', hit.slug)}
                                        className="border-on-accent/20 bg-on-accent/10 hover:bg-on-accent/20 flex h-full flex-col rounded-[10px] border px-4.5 py-4 transition-colors"
                                    >
                                        {/* Two-line name slot keeps prices aligned across the row. */}
                                        <span className="font-display line-clamp-2 min-h-[50px] text-[18px] leading-snug font-semibold">{title}</span>
                                        <span className="tracking-caps mt-0.5 block min-h-[14px] text-[9.5px] uppercase opacity-75">
                                            {weight ?? ''}
                                        </span>
                                        <span className="mt-2.5 flex items-baseline gap-2 whitespace-nowrap">
                                            {hit.promoPrice !== null && <s className="text-[12.5px] opacity-75">{formatGrosze(hit.price, false)}</s>}
                                            <span className="font-display text-[19px] font-semibold">
                                                {formatGrosze(hit.promoPrice ?? hit.price)}
                                            </span>
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* O nas */}
            <section id="o-nas" className="mx-auto w-full max-w-[1160px] px-6 pt-20">
                <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
                    <div>
                        <p className="tracking-caps text-terra-600 text-xs font-medium uppercase">O nas</p>
                        <h2 className="font-display text-ink-900 mt-3.5 text-[clamp(28px,3.5vw,36px)] leading-[1.15] font-semibold text-balance">
                            DK DOG — Świat Gryzaków i{' '}Przysmaków
                        </h2>
                        <p className="text-ink-700 mt-4.5 text-pretty">
                            <strong>DK DOG to świat naturalnych gryzaków i przysmaków dla psów.</strong> Jesteśmy marką, która stawia na prosty skład,
                            najwyższą jakość produktów i zadowolenie psich podniebień.
                        </p>
                        <p className="text-ink-500 mt-3.5 text-pretty">
                            W sklepie znajdziesz wysokiej jakości gryzaki, przysmaki, karmy, suplementy i akcesoria — produkty wybrane świadomie, z
                            myślą o zdrowiu, potrzebach i codziennym życiu z pupilem.
                        </p>
                        <a
                            href="#dlaczego"
                            className="border-line-strong tracking-caps text-ink-900 hover:bg-cream-200 mt-6 inline-flex items-center gap-2 rounded-full border px-6.5 py-3 text-xs font-medium uppercase transition-colors"
                        >
                            Dowiedz się więcej
                        </a>
                    </div>
                    {/* Client packaging photo lands here later. */}
                    <div className="border-line bg-cream-100 text-ink-300 grid h-[clamp(280px,36vw,400px)] place-items-center rounded-2xl border">
                        <PawPrint size={48} strokeWidth={1.2} />
                    </div>
                </div>

                <div className="border-line mt-14 grid gap-8 border-t pt-8 sm:grid-cols-3">
                    {[
                        ['Naturalny skład', 'Bez zbędnych dodatków, barwników i aromatów.'],
                        ['Ogromny wybór', 'Różne mięsa, rozmiary, struktury i stopnie twardości.'],
                        ['Wiemy, co wybierać', 'Pomożemy dobrać produkt do potrzeb Twojego psa.'],
                    ].map(([heading, text]) => (
                        <div key={heading}>
                            <h3 className="font-display text-ink-900 text-[21px] font-semibold">{heading}</h3>
                            <p className="text-ink-500 mt-2 text-[13.5px]">{text}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Dlaczego my */}
            <section id="dlaczego" className="mx-auto w-full max-w-[1160px] px-6 pt-20 pb-4">
                <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
                    <div className="order-2 lg:order-1">
                        <ul className="grid list-none grid-cols-3 gap-3.5 sm:gap-4" aria-label="Rodzaje mięsa w ofercie">
                            {meatTiles.map((meat) => (
                                <li key={meat.value}>
                                    <Link
                                        href={route('shop', { mieso: meat.value })}
                                        className="border-line bg-paper shadow-card flex flex-col items-center gap-2 rounded-2xl border px-2 pt-4 pb-3 transition-[box-shadow,transform] duration-200 hover:-translate-y-[2px] hover:shadow-[0_2px_6px_rgba(61,50,35,.09),0_10px_24px_rgba(61,50,35,.11)]"
                                    >
                                        <img src={meatIconSrc(meat.value)!} alt="" className="h-16 w-16 object-contain sm:h-20 sm:w-20" />
                                        <span className="tracking-label text-ink-500 text-center text-[10px] font-medium uppercase">
                                            {meat.label}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="order-1 lg:order-2">
                        <p className="tracking-caps text-terra-600 text-xs font-medium uppercase">Dlaczego my</p>
                        <h2 className="font-display text-ink-900 mt-3.5 text-[clamp(28px,3.5vw,36px)] leading-[1.15] font-semibold text-balance">
                            Wiemy, że każdy pupil ma inne potrzeby
                        </h2>
                        <p className="text-ink-500 mt-4.5 text-pretty">
                            Jesteśmy polskim producentem naturalnych gryzaków i przysmaków, tworzonych z myślą o codziennym nagradzaniu, treningu oraz
                            potrzebie dłuższego żucia. W ofercie mamy gryzaki m.in. z wołowiny, jagnięciny, kaczki, indyka, koniny, kozy, dziczyzny,
                            ryb czy wielbłąda.
                        </p>
                        <ul className="mt-5 flex list-none flex-col gap-2.5">
                            {[
                                'małe i wygodne przysmaki do treningu,',
                                'delikatniejsze kąski dla mniejszych i starszych psów,',
                                'twardsze gryzaki zapewniające zajęcie na dłużej,',
                                'produkty z mniej popularnych źródeł białka,',
                                'różne wielkości, struktury i stopnie twardości.',
                            ].map((item) => (
                                <li key={item} className="text-ink-700 flex items-baseline gap-3">
                                    <span aria-hidden="true" className="bg-terra-500 h-px w-[18px] shrink-0 translate-y-[-4px]" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                        <p className="font-display text-ink-900 mt-5.5 text-[20px] font-semibold">Wybieraj Świadomie z DK DOG.</p>
                    </div>
                </div>
            </section>
        </>
    );
}

Home.layout = (page: ReactNode) => <ShopLayout>{page}</ShopLayout>;
