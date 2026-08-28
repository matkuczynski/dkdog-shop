import { Link } from '@inertiajs/react';
import { Mail, MapPin, Phone } from 'lucide-react';

const columnHeadingClass = 'mb-3.5 text-[11px] font-medium tracking-caps text-ink-300 uppercase';
const columnLinkClass = 'text-[13.5px] text-cream-100 hover:text-paper';
const socialLinks = [
    { label: 'Facebook', href: 'https://www.facebook.com/DKDOGPL' },
    { label: 'Instagram', href: 'https://www.instagram.com/dkdog_' },
    { label: 'TikTok', href: 'https://www.tiktok.com/@dkdogpl' },
];
// These become real routes in Unit 18 (legal pages).
const legalLinks = ['Regulamin sklepu', 'Polityka prywatności', 'Polityka zwrotów', 'Reklamacje', 'Dostawa i płatność'];

export default function SiteFooter() {
    return (
        <footer className="bg-ink-900 text-cream-50 mt-auto">
            <div className="mx-auto max-w-[1160px] px-6">
                <div className="border-ink-700 flex flex-wrap items-center gap-x-9 gap-y-3 border-b py-[22px]">
                    <a href="tel:+48577885770" className="text-cream-100 hover:text-paper flex items-center gap-2.5 text-[13.5px]">
                        <Phone size={16} strokeWidth={1.5} />
                        +48 577 885 770
                    </a>
                    <a href="mailto:sklep@dkdog.pl" className="text-cream-100 hover:text-paper flex items-center gap-2.5 text-[13.5px]">
                        <Mail size={16} strokeWidth={1.5} />
                        sklep@dkdog.pl
                    </a>
                    <span className="text-cream-100 flex items-center gap-2.5 text-[13.5px]">
                        <MapPin size={16} strokeWidth={1.5} />
                        ul. A 16 2, 32-086 Węgrzce
                    </span>
                    <div className="flex gap-4.5 md:ml-auto">
                        {socialLinks.map((social) => (
                            <a
                                key={social.label}
                                href={social.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="tracking-caps text-ink-300 hover:text-cream-50 text-[11px] font-medium uppercase"
                            >
                                {social.label}
                            </a>
                        ))}
                    </div>
                </div>

                <div className="flex flex-wrap gap-10 py-11">
                    <div className="min-w-[240px] flex-2">
                        <p className="font-display text-cream-50 text-[30px] font-semibold tracking-[.08em]">
                            D|K <span className="tracking-caps align-middle font-sans text-[13px] font-normal">DOG</span>
                        </p>
                        <p className="text-ink-300 mt-3 max-w-[280px] text-[13.5px] leading-relaxed">
                            Świat gryzaków i przysmaków. Prosty skład, naturalne surowce, polski producent — wybieraj świadomie.
                        </p>
                    </div>
                    <div className="min-w-[150px] flex-1">
                        <p className={columnHeadingClass}>Menu</p>
                        <div className="flex flex-col gap-2.5">
                            <Link href={route('home')} className={columnLinkClass}>
                                Strona główna
                            </Link>
                            <Link href="/#o-nas" className={columnLinkClass}>
                                O nas
                            </Link>
                            <Link href={route('shop')} className={columnLinkClass}>
                                Sklep
                            </Link>
                            <Link href={route('contact')} className={columnLinkClass}>
                                Kontakt
                            </Link>
                            <Link href="/kontakt#wspolpraca" className={columnLinkClass}>
                                Współpraca
                            </Link>
                        </div>
                    </div>
                    <div className="min-w-[150px] flex-1">
                        <p className={columnHeadingClass}>Moje konto</p>
                        <div className="flex flex-col gap-2.5">
                            <Link href="/login" className={columnLinkClass}>
                                Moje konto
                            </Link>
                            <Link href="/login" className={columnLinkClass}>
                                Zamówienia
                            </Link>
                            <Link href={route('cart')} className={columnLinkClass}>
                                Koszyk
                            </Link>
                        </div>
                    </div>
                    <div className="min-w-[150px] flex-1">
                        <p className={columnHeadingClass}>Ważne linki</p>
                        <div className="flex flex-col gap-2.5">
                            {legalLinks.map((label) => (
                                <a key={label} href="#" className={columnLinkClass}>
                                    {label}
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                <p className="border-ink-700 tracking-label text-ink-400 border-t py-4 text-[11px]">
                    © {new Date().getFullYear()} DK DOG. Wszystkie prawa zastrzeżone.
                </p>
            </div>
        </footer>
    );
}
