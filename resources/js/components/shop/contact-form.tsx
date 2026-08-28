import { router, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, ChevronDown } from 'lucide-react';
import { FormEventHandler, useEffect, useRef, useState } from 'react';

import Field, { fieldBorder, inputClass } from '@/components/shop/field';
import { SharedData } from '@/types';

const topicOptions = [
    { value: 'order', label: 'Pytanie o zamówienie' },
    { value: 'product', label: 'Pytanie o produkt' },
    { value: 'b2b', label: 'Współpraca B2B' },
    { value: 'other', label: 'Inne' },
];

interface ContactFormData {
    name: string;
    email: string;
    phone: string;
    topic: string;
    message: string;
    consent: boolean;
    website: string;
}

export default function ContactForm() {
    const { flash } = usePage<SharedData>().props;
    const { data, setData, post, processing, errors, reset } = useForm<ContactFormData>({
        name: '',
        email: '',
        phone: '',
        topic: '',
        message: '',
        consent: false,
        website: '',
    });
    const [sent, setSent] = useState(false);
    const [throttled, setThrottled] = useState(false);
    const cardRef = useRef<HTMLDivElement>(null);

    // A 429 (throttle) is not a validation error — show a friendly message instead of Inertia's modal.
    useEffect(() => {
        return router.on('invalid', (event) => {
            if (event.detail.response?.status === 429) {
                event.preventDefault();
                setThrottled(true);
            }
        });
    }, []);

    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            cardRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
        }
    }, [errors]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        setThrottled(false);
        post(route('contact.store'), {
            preserveScroll: true,
            onSuccess: () => setSent(true),
        });
    };

    if (sent) {
        return (
            <div ref={cardRef} role="status" className="flex flex-col items-start gap-4 py-6">
                <CheckCircle2 size={32} strokeWidth={1.5} className="text-sage-600" />
                <h3 className="font-display text-ink-900 text-[22px] font-semibold">Dziękujemy za wiadomość!</h3>
                <p className="text-ink-500 text-pretty">
                    {flash.success ?? 'Odpowiemy najszybciej, jak to możliwe — zwykle w ciągu 24 godzin w dni robocze.'}
                </p>
                <button
                    type="button"
                    onClick={() => {
                        reset();
                        setSent(false);
                    }}
                    className="border-line-strong tracking-caps text-ink-700 hover:bg-cream-100 mt-2 inline-flex rounded-full border px-6 py-3 text-xs font-medium uppercase transition-colors"
                >
                    Wyślij kolejną wiadomość
                </button>
            </div>
        );
    }

    return (
        <div ref={cardRef}>
            <form onSubmit={submit} noValidate className="flex flex-col gap-4">
                <Field label="Imię i nazwisko *" htmlFor="contact-name" error={errors.name}>
                    <input
                        id="contact-name"
                        type="text"
                        autoComplete="name"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        aria-invalid={errors.name ? true : undefined}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        className={`${inputClass} ${fieldBorder(!!errors.name)}`}
                    />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Adres e-mail *" htmlFor="contact-email" error={errors.email}>
                        <input
                            id="contact-email"
                            type="email"
                            autoComplete="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            aria-invalid={errors.email ? true : undefined}
                            aria-describedby={errors.email ? 'contact-email-error' : undefined}
                            className={`${inputClass} ${fieldBorder(!!errors.email)}`}
                        />
                    </Field>
                    <Field label="Numer telefonu" htmlFor="contact-phone" optional error={errors.phone}>
                        <input
                            id="contact-phone"
                            type="tel"
                            autoComplete="tel"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            aria-invalid={errors.phone ? true : undefined}
                            aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
                            className={`${inputClass} ${fieldBorder(!!errors.phone)}`}
                        />
                    </Field>
                </div>

                <Field label="Temat *" htmlFor="contact-topic" error={errors.topic}>
                    <div className="relative">
                        <select
                            id="contact-topic"
                            value={data.topic}
                            onChange={(e) => setData('topic', e.target.value)}
                            aria-invalid={errors.topic ? true : undefined}
                            aria-describedby={errors.topic ? 'contact-topic-error' : undefined}
                            className={`${inputClass} ${fieldBorder(!!errors.topic)} appearance-none pr-10 ${data.topic ? '' : 'text-ink-400'}`}
                        >
                            <option value="" disabled>
                                Wybierz temat
                            </option>
                            {topicOptions.map((option) => (
                                <option key={option.value} value={option.value} className="text-ink-700">
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <ChevronDown
                            size={16}
                            aria-hidden="true"
                            className="text-ink-500 pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2"
                        />
                    </div>
                </Field>

                <Field label="Wiadomość *" htmlFor="contact-message" error={errors.message}>
                    <textarea
                        id="contact-message"
                        rows={5}
                        value={data.message}
                        onChange={(e) => setData('message', e.target.value)}
                        aria-invalid={errors.message ? true : undefined}
                        aria-describedby={errors.message ? 'contact-message-error' : undefined}
                        className={`${inputClass} ${fieldBorder(!!errors.message)} resize-y leading-relaxed`}
                    />
                </Field>

                <div className="flex flex-col gap-1.5">
                    <label className="text-ink-500 flex cursor-pointer items-start gap-2.5 text-[13.5px]">
                        <input
                            type="checkbox"
                            checked={data.consent}
                            onChange={(e) => setData('consent', e.target.checked)}
                            aria-invalid={errors.consent ? true : undefined}
                            className="accent-terra-600 mt-0.5 size-4"
                        />
                        <span>
                            Akceptuję{' '}
                            <a href="#" className="text-slate-600 underline-offset-3 hover:underline">
                                Politykę prywatności
                            </a>
                            . *
                        </span>
                    </label>
                    {errors.consent && <p className="text-danger text-[13px]">{errors.consent}</p>}
                    <p className="text-ink-500 text-[12.5px]">
                        Administratorem danych osobowych jest DK DOG. Dane z formularza przetwarzamy wyłącznie w celu odpowiedzi na Twoją wiadomość.
                    </p>
                </div>

                <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
                    <label>
                        Nie wypełniaj tego pola
                        <input
                            type="text"
                            name="website"
                            tabIndex={-1}
                            autoComplete="off"
                            value={data.website}
                            onChange={(e) => setData('website', e.target.value)}
                        />
                    </label>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-4">
                    <button
                        type="submit"
                        disabled={processing}
                        className="bg-terra-600 tracking-caps text-on-accent inline-flex rounded-full px-[34px] py-[15px] text-[13px] font-medium uppercase transition-colors hover:bg-[#8f4c34] disabled:opacity-60"
                    >
                        {processing ? 'Wysyłanie…' : 'Wyślij wiadomość'}
                    </button>
                    {throttled && (
                        <p role="alert" className="text-danger text-[13px]">
                            Za dużo prób — spróbuj ponownie za chwilę.
                        </p>
                    )}
                </div>
            </form>
        </div>
    );
}
