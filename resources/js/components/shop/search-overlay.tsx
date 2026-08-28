import { Link, router } from '@inertiajs/react';
import { LoaderCircle, PawPrint, Search, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { formatGrosze, meatIconSrc, ShopProduct } from '@/lib/shop';

interface SearchOverlayProps {
    open: boolean;
    onClose: () => void;
}

export default function SearchOverlay({ open, onClose }: SearchOverlayProps) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<ShopProduct[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const inputRef = useRef<HTMLInputElement>(null);
    const abortRef = useRef<AbortController | null>(null);
    const trimmed = query.trim();

    useEffect(() => {
        if (!open) return;
        inputRef.current?.focus();
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = '';
        };
    }, [open]);

    // Live results from the first typed character, debounced.
    useEffect(() => {
        abortRef.current?.abort();
        if (!open || trimmed.length < 1) {
            setResults([]);
            setTotal(0);
            setLoading(false);
            setActiveIndex(-1);
            return;
        }
        setLoading(true);
        const controller = new AbortController();
        abortRef.current = controller;
        const timer = setTimeout(async () => {
            try {
                const response = await fetch(`${route('search.suggest')}?q=${encodeURIComponent(trimmed)}`, {
                    signal: controller.signal,
                    headers: { Accept: 'application/json' },
                });
                if (!response.ok) throw new Error(String(response.status));
                const data = (await response.json()) as { results: ShopProduct[]; total: number };
                setResults(data.results);
                setTotal(data.total);
                setActiveIndex(-1);
                setLoading(false);
            } catch (error) {
                if ((error as Error).name !== 'AbortError') {
                    setResults([]);
                    setTotal(0);
                    setLoading(false);
                }
            }
        }, 180);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [open, trimmed]);

    const close = useCallback(() => {
        setQuery('');
        setResults([]);
        setTotal(0);
        setActiveIndex(-1);
        onClose();
    }, [onClose]);

    const goToAllResults = useCallback(() => {
        if (trimmed.length < 1) return;
        close();
        router.get(route('shop'), { szukaj: trimmed });
    }, [trimmed, close]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Szukaj produktów">
            <button type="button" aria-label="Zamknij wyszukiwarkę" onClick={close} className="bg-ink-900/30 absolute inset-0 cursor-default" />
            <div className="border-line bg-paper absolute inset-x-3 top-16 mx-auto max-w-[620px] overflow-hidden rounded-2xl border shadow-[0_2px_6px_rgba(61,50,35,.09),0_18px_44px_rgba(61,50,35,.18)] sm:top-24">
                <div className="border-line flex items-center gap-3 border-b px-4.5 py-1">
                    <Search size={18} strokeWidth={1.5} className="text-terra-600 shrink-0" aria-hidden="true" />
                    <input
                        ref={inputRef}
                        type="text"
                        role="combobox"
                        aria-expanded={results.length > 0}
                        aria-controls="search-results"
                        aria-activedescendant={activeIndex >= 0 ? `search-option-${activeIndex}` : undefined}
                        aria-label="Szukaj produktów"
                        placeholder="Szukaj produktów…"
                        autoComplete="off"
                        spellCheck={false}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Escape') close();
                            if (e.key === 'ArrowDown') {
                                e.preventDefault();
                                setActiveIndex((i) => Math.min(i + 1, results.length - 1));
                            }
                            if (e.key === 'ArrowUp') {
                                e.preventDefault();
                                setActiveIndex((i) => Math.max(i - 1, -1));
                            }
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                if (activeIndex >= 0 && results[activeIndex]) {
                                    close();
                                    router.visit(route('product', results[activeIndex].slug));
                                } else {
                                    goToAllResults();
                                }
                            }
                        }}
                        className="text-ink-700 placeholder:text-ink-400 w-full bg-transparent py-3.5 text-[15.5px] outline-none"
                    />
                    {loading ? (
                        <LoaderCircle size={16} className="text-ink-400 shrink-0 animate-spin" aria-hidden="true" />
                    ) : (
                        <button
                            type="button"
                            onClick={close}
                            aria-label="Zamknij"
                            className="text-ink-500 hover:bg-cream-200 grid size-8 shrink-0 place-items-center rounded-full"
                        >
                            <X size={16} strokeWidth={1.5} />
                        </button>
                    )}
                </div>

                {trimmed.length >= 1 && (
                    <div className="max-h-[min(60vh,480px)] overflow-y-auto">
                        {results.length > 0 ? (
                            <ul id="search-results" role="listbox" aria-label="Wyniki wyszukiwania" className="list-none py-1.5">
                                {results.map((product, index) => {
                                    const icon = meatIconSrc(product.meat);
                                    const active = index === activeIndex;
                                    return (
                                        <li key={product.id} role="option" id={`search-option-${index}`} aria-selected={active}>
                                            <Link
                                                href={route('product', product.slug)}
                                                onClick={close}
                                                onMouseEnter={() => setActiveIndex(index)}
                                                className={`flex items-center gap-3.5 px-4.5 py-2.5 transition-colors ${active ? 'bg-cream-100' : 'hover:bg-cream-100'}`}
                                            >
                                                <span className="border-line bg-cream-100 grid size-11 shrink-0 place-items-center overflow-hidden rounded-[8px] border">
                                                    {product.image ? (
                                                        <img src={product.image} alt="" className="size-full object-cover" />
                                                    ) : icon ? (
                                                        <img src={icon} alt="" className="size-full object-contain p-1" />
                                                    ) : (
                                                        <PawPrint size={16} strokeWidth={1.3} className="text-ink-300" />
                                                    )}
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="text-ink-900 block truncate text-[14.5px]">{product.name}</span>
                                                    <span className="tracking-label text-ink-500 block text-[11px] uppercase">
                                                        {product.categoryName}
                                                    </span>
                                                </span>
                                                <span className="shrink-0 text-right whitespace-nowrap">
                                                    {product.promoPrice !== null ? (
                                                        <>
                                                            <s className="text-ink-500 mr-1.5 text-[11.5px]">{formatGrosze(product.price, false)}</s>
                                                            <span className="font-display text-terra-600 text-[15px] font-semibold">
                                                                {formatGrosze(product.promoPrice)}
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <span className="font-display text-ink-900 text-[15px] font-semibold">
                                                            {formatGrosze(product.price)}
                                                        </span>
                                                    )}
                                                </span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            !loading && (
                                <p className="text-ink-500 px-4.5 py-6 text-center text-[14px]">
                                    Brak wyników dla „{trimmed}”. Sprawdź pisownię albo zobacz{' '}
                                    <Link href={route('shop')} onClick={close} className="text-slate-600 underline-offset-3 hover:underline">
                                        pełną ofertę
                                    </Link>
                                    .
                                </p>
                            )
                        )}

                        {total > 0 && (
                            <button
                                type="button"
                                onClick={goToAllResults}
                                className="border-line tracking-caps hover:bg-cream-100 block w-full border-t px-4.5 py-3 text-center text-xs font-medium text-slate-600 uppercase transition-colors"
                            >
                                Zobacz wszystkie wyniki ({total}) →
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
