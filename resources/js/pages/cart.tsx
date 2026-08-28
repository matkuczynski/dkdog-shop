import { Head, Link } from '@inertiajs/react';
import { ShoppingCart } from 'lucide-react';
import { ReactNode } from 'react';

import ShopLayout from '@/layouts/shop-layout';

// Placeholder cart: branded empty state. Replaced by the full cart page in Unit 10.
export default function Cart() {
    return (
        <>
            <Head title="Koszyk" />

            <section className="mx-auto w-full max-w-[720px] px-6 py-24 text-center">
                <span className="bg-cream-100 text-ink-500 mx-auto grid size-14 place-items-center rounded-full">
                    <ShoppingCart size={22} strokeWidth={1.5} />
                </span>
                <h1 className="font-display text-ink-900 mt-5 text-[clamp(34px,4.5vw,46px)] font-semibold">Koszyk</h1>
                <p className="text-ink-500 mt-3">Twój koszyk jest pusty.</p>
                <Link
                    href={route('shop')}
                    className="bg-terra-600 tracking-caps text-on-accent mt-8 inline-flex rounded-full px-[34px] py-[15px] text-[13px] font-medium uppercase transition-colors hover:bg-[#8f4c34]"
                >
                    Przejdź do sklepu
                </Link>
            </section>
        </>
    );
}

Cart.layout = (page: ReactNode) => <ShopLayout>{page}</ShopLayout>;
