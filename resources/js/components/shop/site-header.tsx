import { Link, usePage } from '@inertiajs/react';
import { Search, ShoppingCart, User } from 'lucide-react';
import { useState } from 'react';

import MobileNav from '@/components/shop/mobile-nav';
import { shopNavItems } from '@/components/shop/nav-items';
import SearchOverlay from '@/components/shop/search-overlay';
import { SharedData } from '@/types';

const iconButtonClass = 'grid size-[42px] place-items-center rounded-full text-ink-700 hover:bg-cream-200';

export default function SiteHeader() {
    const { cartCount, url } = { ...usePage<SharedData>().props, url: usePage().url };
    const [searchOpen, setSearchOpen] = useState(false);

    const isActive = (prefix?: string) => (prefix ? url === prefix || url.startsWith(`${prefix}/`) || url.startsWith(`${prefix}?`) : false);

    return (
        <header className="border-line bg-cream-50 sticky top-0 z-40 border-b">
            <div className="mx-auto flex min-h-[74px] max-w-[1160px] items-center gap-4 px-6 md:gap-8">
                <Link href={route('home')} className="flex items-center py-2">
                    <img src="/images/logo.png" alt="DK DOG" className="h-[50px] w-auto" />
                </Link>

                <nav aria-label="Menu główne" className="hidden flex-1 items-center gap-7 md:flex">
                    {shopNavItems.map((item) => (
                        <Link
                            key={item.label}
                            href={item.href}
                            aria-current={isActive(item.activePrefix) ? 'page' : undefined}
                            className={`tracking-caps border-b py-1.5 text-xs font-medium uppercase ${
                                isActive(item.activePrefix) ? 'border-ink-900 text-ink-900' : 'text-ink-500 hover:text-ink-900 border-transparent'
                            }`}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="ml-auto flex items-center gap-1.5">
                    <button type="button" onClick={() => setSearchOpen(true)} aria-label="Szukaj" className={iconButtonClass}>
                        <Search size={18} strokeWidth={1.5} />
                    </button>
                    <Link href="/login" aria-label="Moje konto" className={`${iconButtonClass} hidden sm:grid`}>
                        <User size={18} strokeWidth={1.5} />
                    </Link>
                    <span className="relative inline-flex">
                        <Link href={route('cart')} aria-label="Koszyk" className={iconButtonClass}>
                            <ShoppingCart size={19} strokeWidth={1.5} />
                        </Link>
                        {cartCount > 0 && (
                            <span
                                data-testid="cart-badge"
                                aria-hidden="true"
                                className="bg-terra-600 text-on-accent pointer-events-none absolute -top-px -right-px grid h-[17px] min-w-[17px] place-items-center rounded-full px-1 text-[10.5px] font-semibold"
                            >
                                {cartCount > 99 ? '99+' : cartCount}
                            </span>
                        )}
                    </span>
                    <MobileNav />
                </div>
            </div>
            <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
        </header>
    );
}
