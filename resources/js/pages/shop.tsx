import { Head, Link } from '@inertiajs/react';
import { ReactNode } from 'react';

import ShopLayout from '@/layouts/shop-layout';

// Placeholder shop: branded empty state. Replaced by the catalog listing in Unit 7.
export default function Shop() {
    return (
        <>
            <Head title="Sklep">
                <meta name="description" content="Sklep DK DOG — naturalne gryzaki, przysmaki, karmy i akcesoria dla psów." />
            </Head>

            <section className="mx-auto w-full max-w-[720px] px-6 py-24 text-center">
                <p className="tracking-caps text-terra-600 text-xs font-medium uppercase">Sklep</p>
                <h1 className="font-display text-ink-900 mt-3.5 text-[clamp(34px,4.5vw,46px)] font-semibold">Katalog już wkrótce</h1>
                <p className="text-ink-500 mx-auto mt-4 max-w-[440px] text-pretty">
                    Pracujemy nad katalogiem produktów. W międzyczasie chętnie doradzimy i odpowiemy na pytania.
                </p>
                <Link
                    href={route('contact')}
                    className="bg-terra-600 tracking-caps text-on-accent mt-8 inline-flex rounded-full px-[34px] py-[15px] text-[13px] font-medium uppercase transition-colors hover:bg-[#8f4c34]"
                >
                    Zapytaj o produkty
                </Link>
            </section>
        </>
    );
}

Shop.layout = (page: ReactNode) => <ShopLayout>{page}</ShopLayout>;
