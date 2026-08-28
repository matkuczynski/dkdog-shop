import { Head, Link } from '@inertiajs/react';
import { ReactNode } from 'react';

import ShopLayout from '@/layouts/shop-layout';

// Placeholder home: hero + anchor stubs. Replaced by the full canvas home in Unit 16.
export default function Home() {
    return (
        <>
            <Head title="DK DOG — Świat gryzaków i przysmaków">
                <meta
                    name="description"
                    content="Naturalne gryzaki i przysmaki dla psów od polskiego producenta. Prosty skład, ogromny wybór — wybieraj świadomie z DK DOG."
                />
            </Head>

            <section className="mx-auto w-full max-w-[1160px] px-6 pt-16 pb-14 text-center">
                <p className="tracking-caps text-terra-600 text-xs font-medium uppercase">DK DOG</p>
                <h1 className="font-display text-ink-900 mx-auto mt-3.5 max-w-[720px] text-[clamp(38px,6vw,60px)] leading-[1.1] font-semibold text-balance">
                    Świat Gryzaków i Przysmaków
                </h1>
                <p className="text-ink-500 mx-auto mt-4 max-w-[520px] text-pretty">
                    Naturalne gryzaki i przysmaki dla psów — prosty skład, polski producent.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                    <Link
                        href={route('shop')}
                        className="bg-terra-600 tracking-caps text-on-accent inline-flex rounded-full px-[34px] py-[15px] text-[13px] font-medium uppercase transition-colors hover:bg-[#8f4c34]"
                    >
                        Zobacz sklep
                    </Link>
                    <Link
                        href={route('contact')}
                        className="border-line-strong tracking-caps text-ink-700 hover:bg-cream-100 inline-flex rounded-full border px-[34px] py-[15px] text-[13px] font-medium uppercase transition-colors"
                    >
                        Kontakt
                    </Link>
                </div>
            </section>

            <section id="hit" className="border-line bg-cream-100 border-t">
                <div className="mx-auto max-w-[1160px] px-6 py-14 text-center">
                    <h2 className="font-display text-ink-900 text-[clamp(26px,3.5vw,34px)] font-semibold">Hit tygodnia</h2>
                    <p className="text-ink-500 mt-3">Ta sekcja pojawi się wraz z katalogiem produktów.</p>
                </div>
            </section>

            <section id="o-nas">
                <div className="mx-auto max-w-[720px] px-6 py-14 text-center">
                    <h2 className="font-display text-ink-900 text-[clamp(26px,3.5vw,34px)] font-semibold">O nas</h2>
                    <p className="text-ink-500 mt-3 text-pretty">
                        DK DOG to świat naturalnych gryzaków i przysmaków dla psów. Jesteśmy marką, która stawia na prosty skład, najwyższą jakość
                        produktów i zadowolenie psich podniebień.
                    </p>
                </div>
            </section>
        </>
    );
}

Home.layout = (page: ReactNode) => <ShopLayout>{page}</ShopLayout>;
