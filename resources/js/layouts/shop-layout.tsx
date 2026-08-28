import { usePage } from '@inertiajs/react';
import { ReactNode, useEffect, useState } from 'react';

import SiteFooter from '@/components/shop/site-footer';
import SiteHeader from '@/components/shop/site-header';
import TopBar from '@/components/shop/top-bar';
import { SharedData } from '@/types';

export default function ShopLayout({ children }: { children: ReactNode }) {
    const { flash } = usePage<SharedData>().props;
    const [dismissedError, setDismissedError] = useState<string | null>(null);

    useEffect(() => {
        setDismissedError(null);
    }, [flash.error]);

    const showError = flash.error && flash.error !== dismissedError;

    return (
        <div className="bg-cream-50 text-ink-700 flex min-h-screen flex-col font-sans antialiased">
            <a
                href="#main"
                className="focus:bg-ink-900 focus:text-cream-50 sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:px-4 focus:py-2"
            >
                Przejdź do treści
            </a>
            <TopBar />
            <SiteHeader />
            {showError && (
                <div role="alert" className="border-b border-rose-500/30 bg-rose-100">
                    <div className="text-danger mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-6 py-3 text-[14px]">
                        <span>{flash.error}</span>
                        <button
                            type="button"
                            onClick={() => setDismissedError(flash.error ?? null)}
                            className="tracking-label text-xs font-medium uppercase hover:underline"
                        >
                            Zamknij
                        </button>
                    </div>
                </div>
            )}
            <main id="main" className="flex flex-1 flex-col">
                {children}
            </main>
            <SiteFooter />
        </div>
    );
}
