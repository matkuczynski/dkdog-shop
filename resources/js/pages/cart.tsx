import { Head, Link, router } from '@inertiajs/react';
import { Check, Leaf, PawPrint, Trash2, Truck } from 'lucide-react';
import { ReactNode } from 'react';

import QtyStepper from '@/components/shop/qty-stepper';
import ShopLayout from '@/layouts/shop-layout';
import { CartLine, CartPayload, formatGrosze, meatIconSrc, productCountLabel, splitProductName } from '@/lib/shop';

interface Props {
    cart: CartPayload;
    shippingMethods: { key: string; label: string; price: number }[];
}

function CartRow({ line }: { line: CartLine }) {
    const { product, qty } = line;
    const { weight } = splitProductName(product.name);
    const icon = meatIconSrc(product.meat);
    const onPromo = product.promoPrice !== null;
    const maxQty = Math.max(1, Math.min(99, product.stock));

    const setQty = (value: number) => router.patch(route('cart.update', product.slug), { qty: value }, { preserveScroll: true, preserveState: true });

    return (
        <div data-testid={`cart-row-${product.slug}`} className="border-line flex flex-wrap items-center gap-4 border-b py-4.5">
            <Link
                href={route('product', product.slug)}
                className="bg-cream-100 grid size-[72px] shrink-0 place-items-center overflow-hidden rounded-[8px]"
            >
                {product.image ? (
                    <img src={product.image} alt="" className="size-full object-cover" />
                ) : icon ? (
                    <img src={icon} alt="" className="size-full object-contain p-1.5" />
                ) : (
                    <PawPrint size={22} strokeWidth={1.3} className="text-ink-300" />
                )}
            </Link>
            <div className="min-w-[150px] flex-1">
                <Link href={route('product', product.slug)} className="font-display text-ink-900 hover:text-ink-700 text-[19px] font-semibold">
                    {product.name}
                </Link>
                <p className="text-ink-500 mt-0.5 text-[13px]">
                    {[weight, product.meatLabel].filter(Boolean).join(' · ')}
                    {(weight || product.meatLabel) && ' · '}
                    {onPromo ? (
                        <>
                            <s>{formatGrosze(product.price, false)}</s> <span className="text-terra-600">{formatGrosze(line.unitPrice)}/szt.</span>
                        </>
                    ) : (
                        <>{formatGrosze(line.unitPrice)}/szt.</>
                    )}
                </p>
            </div>
            <QtyStepper size="sm" value={qty} onChange={setQty} min={0} max={maxQty} label={`Ilość: ${product.name}`} />
            <p className="font-display text-ink-900 w-[84px] text-right text-[19px] font-semibold">{formatGrosze(line.lineTotal)}</p>
            <button
                type="button"
                aria-label={`Usuń ${product.name} z koszyka`}
                onClick={() => router.delete(route('cart.destroy', product.slug), { preserveScroll: true, preserveState: true })}
                className="text-ink-400 hover:bg-cream-200 hover:text-danger grid size-9 place-items-center rounded-full transition-colors"
            >
                <Trash2 size={15} strokeWidth={1.5} />
            </button>
        </div>
    );
}

export default function Cart({ cart, shippingMethods }: Props) {
    const setShipping = (method: string) => router.patch(route('cart.shipping'), { method }, { preserveScroll: true, preserveState: true });

    return (
        <>
            <Head title="Koszyk" />

            {cart.count === 0 ? (
                <section className="mx-auto w-full max-w-[560px] flex-1 px-6 py-24 text-center">
                    <span className="text-ink-300 flex justify-center">
                        <PawPrint size={44} strokeWidth={1.2} />
                    </span>
                    <h1 className="font-display text-ink-900 mt-4.5 mb-2.5 text-[34px] font-semibold">Twój koszyk jest pusty</h1>
                    <p className="text-ink-500">Twój pies już wie, czego chce.</p>
                    <Link
                        href={route('shop')}
                        className="bg-terra-600 tracking-caps text-on-accent mt-7 inline-flex rounded-full px-[34px] py-[15px] text-[13px] font-medium uppercase transition-colors hover:bg-[#8f4c34]"
                    >
                        Zobacz sklep
                    </Link>
                </section>
            ) : (
                <div className="mx-auto w-full max-w-[1160px] px-6 pt-11 pb-16">
                    <div className="mb-7 flex flex-wrap items-baseline justify-between gap-2.5">
                        <h1 className="font-display text-ink-900 text-[clamp(34px,4.5vw,44px)] font-semibold">
                            Koszyk <span className="text-ink-500 font-sans text-[15px] font-normal">· {productCountLabel(cart.count)}</span>
                        </h1>
                        <Link href={route('shop')} className="tracking-caps text-xs font-medium text-slate-600 uppercase hover:text-slate-500">
                            ← Kontynuuj zakupy
                        </Link>
                    </div>

                    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_400px]">
                        <div>
                            <div className="border-line border-t">
                                {cart.items.map((line) => (
                                    <CartRow key={line.product.id} line={line} />
                                ))}
                            </div>
                            <p className="text-ink-500 mt-5 flex items-center gap-2.5 text-[13.5px]">
                                <Leaf size={16} strokeWidth={1.5} />
                                Wszystkie produkty: jeden składnik, suszone powietrznie, bez konserwantów.
                            </p>
                        </div>

                        <aside className="border-line bg-paper shadow-card rounded-[10px] border p-6 pb-7 lg:sticky lg:top-[104px]">
                            <h2 className="tracking-caps text-ink-500 mb-4.5 text-xs font-medium uppercase">Podsumowanie</h2>

                            <div className="text-ink-500 mb-2 flex justify-between">
                                <span>Produkty ({cart.count} szt.)</span>
                                <span>{formatGrosze(cart.subtotal)}</span>
                            </div>

                            <fieldset className="mb-2">
                                <legend className="sr-only">Sposób dostawy</legend>
                                {shippingMethods.map((method) => (
                                    <label key={method.key} className="text-ink-500 flex cursor-pointer items-center justify-between gap-2 py-1">
                                        <span className="flex items-center gap-2.5">
                                            <input
                                                type="radio"
                                                name="shipping"
                                                value={method.key}
                                                checked={cart.shippingMethod === method.key}
                                                onChange={() => setShipping(method.key)}
                                                className="accent-terra-600 size-4"
                                            />
                                            {method.label}
                                        </span>
                                        <span>{cart.freeShipping ? 'Gratis' : formatGrosze(method.price)}</span>
                                    </label>
                                ))}
                            </fieldset>

                            {cart.freeShipping ? (
                                <p className="text-sage-600 mt-3 mb-1 flex items-center gap-2 text-[13px]">
                                    <Check size={17} strokeWidth={1.5} />
                                    Masz darmową dostawę
                                </p>
                            ) : (
                                <div className="mt-3 mb-1">
                                    <p className="text-sage-600 flex items-center gap-2 text-[13px]">
                                        <Truck size={17} strokeWidth={1.5} />
                                        <span>
                                            Do darmowej dostawy brakuje <strong>{formatGrosze(cart.missingToFree)}</strong>
                                        </span>
                                    </p>
                                    <div className="bg-cream-200 mt-2.5 h-1 overflow-hidden rounded-full">
                                        <div className="bg-sage-600 h-full rounded-full" style={{ width: `${cart.progressPct}%` }} />
                                    </div>
                                </div>
                            )}

                            <div className="border-line font-display text-ink-900 mt-3.5 flex justify-between border-t pt-3.5 text-[23px] font-semibold">
                                <span>Razem</span>
                                <span>{formatGrosze(cart.total)}</span>
                            </div>

                            {/* Checkout arrives with Unit 13; promo codes with Unit 11. */}
                            <button
                                type="button"
                                disabled
                                title="Płatności będą dostępne wkrótce"
                                className="bg-terra-600 tracking-caps text-on-accent mt-4.5 flex w-full justify-center rounded-full px-[34px] py-[15px] text-[13px] font-medium uppercase opacity-60"
                            >
                                Do kasy
                            </button>
                            <p className="text-ink-500 mt-3 text-center text-[12px]">
                                {shippingMethods.map((m) => `${m.label} ${formatGrosze(m.price)}`).join(' · ')} · Darmowa dostawa od{' '}
                                {formatGrosze(cart.freeShippingThreshold)}
                            </p>
                        </aside>
                    </div>
                </div>
            )}
        </>
    );
}

Cart.layout = (page: ReactNode) => <ShopLayout>{page}</ShopLayout>;
