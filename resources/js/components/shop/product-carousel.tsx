import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PointerEvent, useCallback, useEffect, useRef, useState } from 'react';

import ProductCard from '@/components/shop/product-card';
import { ShopProduct } from '@/lib/shop';

interface ProductCarouselProps {
    products: ShopProduct[];
    ariaLabel: string;
    testId?: string;
}

/**
 * Dependency-free swipeable carousel: native touch scrolling with snap
 * points, mouse drag-to-scroll on desktop (with click suppression after a
 * drag), and arrow buttons that page through the list.
 */
export default function ProductCarousel({ products, ariaLabel, testId }: ProductCarouselProps) {
    const scrollerRef = useRef<HTMLUListElement>(null);
    const drag = useRef({ down: false, moved: false, startX: 0, startScroll: 0 });
    const [canPrev, setCanPrev] = useState(false);
    const [canNext, setCanNext] = useState(false);

    const updateArrows = useCallback(() => {
        const el = scrollerRef.current;
        if (!el) return;
        setCanPrev(el.scrollLeft > 4);
        setCanNext(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
    }, []);

    useEffect(() => {
        updateArrows();
        const el = scrollerRef.current;
        el?.addEventListener('scroll', updateArrows, { passive: true });
        window.addEventListener('resize', updateArrows);
        return () => {
            el?.removeEventListener('scroll', updateArrows);
            window.removeEventListener('resize', updateArrows);
        };
    }, [updateArrows, products.length]);

    const scrollByPage = (direction: -1 | 1) => {
        const el = scrollerRef.current;
        el?.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: 'smooth' });
    };

    // Mouse drag-to-scroll; touch devices scroll natively.
    const onPointerDown = (e: PointerEvent<HTMLUListElement>) => {
        if (e.pointerType !== 'mouse') return;
        const el = scrollerRef.current;
        if (!el) return;
        drag.current = { down: true, moved: false, startX: e.clientX, startScroll: el.scrollLeft };
        el.style.scrollSnapType = 'none';
    };

    const onPointerMove = (e: PointerEvent<HTMLUListElement>) => {
        if (!drag.current.down) return;
        const el = scrollerRef.current;
        if (!el) return;
        const dx = e.clientX - drag.current.startX;
        if (Math.abs(dx) > 5) drag.current.moved = true;
        el.scrollLeft = drag.current.startScroll - dx;
    };

    const endDrag = () => {
        if (!drag.current.down) return;
        drag.current.down = false;
        const el = scrollerRef.current;
        if (el) el.style.scrollSnapType = '';
    };

    return (
        <div className="relative" role="region" aria-label={ariaLabel}>
            <ul
                ref={scrollerRef}
                data-testid={testId}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerLeave={endDrag}
                onPointerCancel={endDrag}
                onClickCapture={(e) => {
                    if (drag.current.moved) {
                        e.preventDefault();
                        e.stopPropagation();
                        drag.current.moved = false;
                    }
                }}
                className="scrollbar-hidden flex cursor-grab snap-x snap-mandatory list-none gap-4 overflow-x-auto scroll-smooth pb-1 select-none active:cursor-grabbing"
            >
                {products.map((product) => (
                    <li key={product.id} className="w-[230px] shrink-0 snap-start sm:w-[248px]">
                        <ProductCard product={product} />
                    </li>
                ))}
            </ul>

            {canPrev && (
                <button
                    type="button"
                    aria-label="Przewiń w lewo"
                    onClick={() => scrollByPage(-1)}
                    className="border-line bg-paper text-ink-700 shadow-card hover:bg-cream-100 absolute top-1/2 left-0 hidden size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border transition-colors sm:grid"
                >
                    <ChevronLeft size={18} strokeWidth={1.5} />
                </button>
            )}
            {canNext && (
                <button
                    type="button"
                    aria-label="Przewiń w prawo"
                    onClick={() => scrollByPage(1)}
                    className="border-line bg-paper text-ink-700 shadow-card hover:bg-cream-100 absolute top-1/2 right-0 hidden size-10 translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border transition-colors sm:grid"
                >
                    <ChevronRight size={18} strokeWidth={1.5} />
                </button>
            )}
        </div>
    );
}
