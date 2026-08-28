import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

/** Posts a product to the cart with a short "added" confirmation state. */
export function useAddToCart(productId: number) {
    const [processing, setProcessing] = useState(false);
    const [added, setAdded] = useState(false);
    const timer = useRef<number | null>(null);

    useEffect(
        () => () => {
            if (timer.current) window.clearTimeout(timer.current);
        },
        [],
    );

    const add = useCallback(
        (qty = 1) => {
            router.post(
                route('cart.store'),
                { product_id: productId, qty },
                {
                    preserveScroll: true,
                    preserveState: true,
                    onStart: () => setProcessing(true),
                    onFinish: () => setProcessing(false),
                    onSuccess: () => {
                        setAdded(true);
                        if (timer.current) window.clearTimeout(timer.current);
                        timer.current = window.setTimeout(() => setAdded(false), 1600);
                    },
                },
            );
        },
        [productId],
    );

    return { add, processing, added };
}
