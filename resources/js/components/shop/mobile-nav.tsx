import { Link } from '@inertiajs/react';
import { Mail, Menu, Phone } from 'lucide-react';
import { useState } from 'react';

import { shopNavItems } from '@/components/shop/nav-items';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

export default function MobileNav() {
    const [open, setOpen] = useState(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
                aria-label="Otwórz menu"
                className="text-ink-700 hover:bg-cream-200 grid size-[42px] place-items-center rounded-full md:hidden"
            >
                <Menu size={20} strokeWidth={1.5} />
            </SheetTrigger>
            <SheetContent side="right" className="border-line bg-cream-50 text-ink-700">
                <SheetHeader className="text-left">
                    <SheetTitle className="font-display text-ink-900 text-[22px] font-semibold">Menu</SheetTitle>
                </SheetHeader>
                <nav aria-label="Menu mobilne" className="mt-4 flex flex-col">
                    {shopNavItems.map((item) => (
                        <Link
                            key={item.label}
                            href={item.href}
                            onClick={() => setOpen(false)}
                            className="border-line tracking-caps text-ink-700 hover:text-ink-900 border-b py-3.5 text-xs font-medium uppercase"
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>
                <div className="mt-6 flex flex-col gap-3 text-[14px]">
                    <a href="tel:+48577885770" className="text-ink-700 hover:text-ink-900 flex items-center gap-3 py-1">
                        <Phone size={16} strokeWidth={1.5} className="text-terra-600" />
                        +48 577 885 770
                    </a>
                    <a href="mailto:sklep@dkdog.pl" className="text-ink-700 hover:text-ink-900 flex items-center gap-3 py-1">
                        <Mail size={16} strokeWidth={1.5} className="text-terra-600" />
                        sklep@dkdog.pl
                    </a>
                </div>
            </SheetContent>
        </Sheet>
    );
}
