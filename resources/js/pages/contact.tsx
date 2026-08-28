import { Head } from '@inertiajs/react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { ReactNode } from 'react';

import ContactForm from '@/components/shop/contact-form';
import ShopLayout from '@/layouts/shop-layout';

const capsLabelClass = 'text-[11px] font-medium tracking-caps text-ink-500 uppercase';
const contactRowClass = 'flex items-center gap-3 text-ink-700';

export default function Contact() {
    return (
        <>
            <Head title="Kontakt i współpraca">
                <meta
                    name="description"
                    content="Skontaktuj się z DK DOG — pytania o zamówienia i produkty oraz współpraca B2B. Telefon, e-mail i sklep stacjonarny k. Krakowa."
                />
            </Head>

            <div className="mx-auto w-full max-w-[1160px] px-6 pt-12 pb-20">
                <div className="max-w-[620px]">
                    <p className="tracking-caps text-terra-600 text-xs font-medium uppercase">Kontakt</p>
                    <h1 className="font-display text-ink-900 mt-3.5 text-[clamp(34px,4.5vw,46px)] leading-[1.1] font-semibold">
                        Kontakt i współpraca
                    </h1>
                    <p className="text-ink-500 mt-4 text-pretty">
                        Masz pytanie o zamówienie lub nasze produkty? A może chcesz nawiązać współpracę? Napisz do nas — odpowiadamy w ciągu 24 godzin
                        w dni robocze.
                    </p>
                </div>

                <div className="mt-11 grid items-start gap-8 lg:grid-cols-2 lg:gap-13">
                    <section aria-labelledby="contact-form-heading" className="border-line bg-paper shadow-card rounded-2xl border p-6 md:p-8">
                        <h2 id="contact-form-heading" className="tracking-caps text-ink-500 mb-5 text-xs font-medium uppercase">
                            Napisz do nas
                        </h2>
                        <ContactForm />
                    </section>

                    <section aria-labelledby="contact-info-heading">
                        <h2 id="contact-info-heading" className="font-display text-ink-900 text-[28px] font-semibold">
                            Bądźmy w kontakcie
                        </h2>
                        <div className="mt-5 flex flex-col gap-3.5">
                            <a href="tel:+48577885770" className={`${contactRowClass} hover:text-ink-900`}>
                                <Phone size={17} strokeWidth={1.5} className="text-terra-600 shrink-0" />
                                +48 577 885 770
                            </a>
                            <a href="mailto:biuro@dkdog.pl" className={`${contactRowClass} hover:text-ink-900`}>
                                <Mail size={17} strokeWidth={1.5} className="text-terra-600 shrink-0" />
                                Biuro: biuro@dkdog.pl
                            </a>
                            <a href="mailto:sklep@dkdog.pl" className={`${contactRowClass} hover:text-ink-900`}>
                                <Mail size={17} strokeWidth={1.5} className="text-terra-600 shrink-0" />
                                Sklep: sklep@dkdog.pl
                            </a>
                        </div>

                        <div className="mt-6">
                            <p className={capsLabelClass}>Biuro / korespondencja</p>
                            <p className={`${contactRowClass} mt-2`}>
                                <MapPin size={17} strokeWidth={1.5} className="text-terra-600 shrink-0" />
                                Osiedle Avia 3/88, 31-877 Kraków
                            </p>
                        </div>

                        <div className="border-line mt-5 border-t pt-4.5">
                            <p className={capsLabelClass}>Sprzedaż stacjonarna</p>
                            <p className={`${contactRowClass} mt-2`}>
                                <MapPin size={17} strokeWidth={1.5} className="text-terra-600 shrink-0" />
                                ul. A 16 2, 32-086 Węgrzce
                            </p>
                            <p className="text-ink-500 mt-1 pl-[29px] text-[13px]">pon.–pt. 9:00–17:00</p>
                        </div>

                        <div className="mt-5">
                            <a
                                href="https://maps.google.com/?q=ul.+A+16+2,+32-086+Wegrzce"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="border-line bg-cream-100 hover:bg-cream-200 grid h-[220px] place-items-center overflow-hidden rounded-2xl border transition-colors"
                            >
                                <span className="text-ink-500 flex flex-col items-center gap-2 text-sm">
                                    <MapPin size={22} strokeWidth={1.5} />
                                    Mapa dojazdu — otwórz w Google Maps
                                </span>
                            </a>
                            <p className="text-ink-500 mt-2 text-[13px]">Sklep stacjonarny — Węgrzce k. Krakowa</p>
                        </div>
                    </section>
                </div>

                <section
                    id="wspolpraca"
                    aria-labelledby="coop-heading"
                    className="border-line mt-16 grid items-center gap-8 border-t pt-14 lg:grid-cols-2 lg:gap-14"
                >
                    <div>
                        <p className="tracking-caps text-terra-600 text-xs font-medium uppercase">Współpraca</p>
                        <h2
                            id="coop-heading"
                            className="font-display text-ink-900 mt-3.5 text-[clamp(26px,3.5vw,34px)] leading-tight font-semibold text-balance"
                        >
                            Miejsce tworzone z pasji
                        </h2>
                        <p className="text-ink-500 mt-4 text-pretty">
                            DK DOG to miejsce tworzone z pasji. Nieustannie się rozwijamy i jesteśmy otwarci na różne formy współpracy. W celu
                            uzyskania oferty:
                        </p>
                        <ul className="mt-4 flex list-none flex-col gap-2.5">
                            {['handlowej (B2B),', 'dla klubów, ośrodków i hodowców,', 'dotyczącej sponsoringu imprez i wydarzeń,'].map((item) => (
                                <li key={item} className="flex items-baseline gap-3">
                                    <span aria-hidden="true" className="bg-terra-500 h-px w-[18px] shrink-0 translate-y-[-4px]" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                        <p className="text-ink-700 mt-4">
                            napisz do nas:{' '}
                            <a
                                href="mailto:biuro@dkdog.pl"
                                className="font-semibold text-slate-600 underline-offset-3 hover:text-slate-500 hover:underline"
                            >
                                biuro@dkdog.pl
                            </a>
                        </p>
                    </div>

                    <div className="clip-wave-top bg-ochre-500 rounded-2xl px-6 pt-11 pb-10 md:px-12">
                        <p className="tracking-caps text-ink-900/70 text-[11px] font-medium uppercase">ŁAPKalendarz</p>
                        <h3 className="font-display text-ink-900 mt-2.5 text-[26px] font-medium text-balance">Podobają Ci się produkty DK DOG?</h3>
                        <p className="text-ink-900/80 mt-3 text-[14.5px] leading-relaxed text-pretty">
                            Zobacz, gdzie i kiedy możesz nas spotkać — i zaproś nas na organizowane przez Ciebie wydarzenie: zawody, targi lub wystawy
                            w Twojej okolicy.
                        </p>
                        <a
                            href="https://www.facebook.com/DKDOGPL"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-ink-900 tracking-caps text-cream-50 hover:bg-ink-700 mt-5 inline-flex rounded-full px-7 py-3.5 text-xs font-medium uppercase transition-colors"
                        >
                            Zobacz ŁAPKalendarz
                        </a>
                    </div>
                </section>
            </div>
        </>
    );
}

Contact.layout = (page: ReactNode) => <ShopLayout>{page}</ShopLayout>;
