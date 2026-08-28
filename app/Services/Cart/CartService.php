<?php

namespace App\Services\Cart;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Session;

/**
 * The single write-path for carts. Guest carts are referenced by a
 * session-stored cart id (never the session id itself — it regenerates
 * at login); a user's cart is found by user_id and adopted on login.
 */
class CartService
{
    private const SESSION_KEY = 'cart_id';

    private const SHIPPING_KEY = 'shipping_method';

    public const MAX_QTY = 99;

    public function current(bool $create = false): ?Cart
    {
        if ($user = Auth::user()) {
            $cart = Cart::query()->firstWhere('user_id', $user->id);

            if (! $cart && ($guestCart = $this->sessionCart())) {
                $guestCart->update(['user_id' => $user->id]);
                Session::forget(self::SESSION_KEY);

                return $guestCart;
            }

            if (! $cart && $create) {
                $cart = Cart::query()->create(['user_id' => $user->id]);
            }

            return $cart;
        }

        $cart = $this->sessionCart();

        if (! $cart && $create) {
            $cart = Cart::query()->create();
            Session::put(self::SESSION_KEY, $cart->id);
        }

        return $cart;
    }

    private function sessionCart(): ?Cart
    {
        $id = Session::get(self::SESSION_KEY);

        return $id ? Cart::query()->whereNull('user_id')->find($id) : null;
    }

    /** @return string|null flash notice when the quantity had to be clamped */
    public function add(Product $product, int $qty): ?string
    {
        $cart = $this->current(create: true);
        $item = $cart->items()->firstOrNew(['product_id' => $product->id]);

        $requested = ($item->exists ? $item->qty : 0) + max(1, $qty);
        $clamped = $this->clamp($requested, $product);

        $item->qty = $clamped;
        $item->save();

        return $clamped < $requested ? "Maksymalna dostępna ilość produktu „{$product->name}” to {$clamped} szt." : null;
    }

    public function updateQty(Product $product, int $qty): void
    {
        $cart = $this->current();

        if (! $cart) {
            return;
        }

        if ($qty <= 0) {
            $cart->items()->where('product_id', $product->id)->delete();

            return;
        }

        $cart->items()->where('product_id', $product->id)->update(['qty' => $this->clamp($qty, $product)]);
    }

    public function remove(Product $product): void
    {
        $this->current()?->items()->where('product_id', $product->id)->delete();
    }

    private function clamp(int $qty, Product $product): int
    {
        return max(1, min($qty, self::MAX_QTY, max(1, $product->stock)));
    }

    /**
     * Cart items with products loaded; lines whose product went inactive or
     * out of catalog are dropped here (the plan's stale-line rule).
     *
     * @return array{items: Collection<int, CartItem>, dropped: list<string>}
     */
    public function items(): array
    {
        $cart = $this->current();

        if (! $cart) {
            return ['items' => collect(), 'dropped' => []];
        }

        $items = $cart->items()->with(['product.category:id,name,slug,parent_id', 'product.media'])->get();

        [$stale, $fresh] = $items->partition(fn (CartItem $item) => $item->product === null || ! $item->product->is_active);

        $dropped = [];
        foreach ($stale as $item) {
            $dropped[] = $item->product?->name ?? 'Produkt';
            $item->delete();
        }

        return ['items' => $fresh->values(), 'dropped' => $dropped];
    }

    public function count(): int
    {
        $cart = $this->current();

        if (! $cart) {
            return 0;
        }

        return (int) $cart->items()
            ->whereHas('product', fn ($q) => $q->where('is_active', true))
            ->sum('qty');
    }

    public function shippingMethod(): string
    {
        $method = Session::get(self::SHIPPING_KEY, 'courier');

        return array_key_exists($method, config('shop.shipping_methods')) ? $method : 'courier';
    }

    public function setShippingMethod(string $method): void
    {
        if (array_key_exists($method, config('shop.shipping_methods'))) {
            Session::put(self::SHIPPING_KEY, $method);
        }
    }

    /** Full payload for the Koszyk page. All amounts are integer grosze. */
    public function payload(): array
    {
        ['items' => $items, 'dropped' => $dropped] = $this->items();

        $lines = $items->map(fn (CartItem $item) => [
            'product' => [...$item->product->toCard(), 'meatLabel' => $item->product->meatLabel()],
            'qty' => $item->qty,
            'unitPrice' => $item->product->currentPrice(),
            'lineTotal' => $item->product->currentPrice() * $item->qty,
        ])->values();

        $subtotal = $lines->sum('lineTotal');
        $count = $lines->sum('qty');
        $threshold = (int) config('shop.free_shipping_threshold');
        $method = $this->shippingMethod();
        $freeShipping = $subtotal >= $threshold;
        $shippingCost = ($count === 0 || $freeShipping) ? 0 : (int) config("shop.shipping_methods.{$method}.price");

        return [
            'items' => $lines,
            'count' => $count,
            'subtotal' => $subtotal,
            'shippingMethod' => $method,
            'shippingCost' => $shippingCost,
            'freeShipping' => $freeShipping,
            'freeShippingThreshold' => $threshold,
            'missingToFree' => max(0, $threshold - $subtotal),
            'progressPct' => $threshold > 0 ? min(100, (int) round($subtotal * 100 / $threshold)) : 100,
            'total' => $subtotal + $shippingCost,
            'dropped' => $dropped,
        ];
    }

    /** Merge the guest session cart into the user's cart at login. */
    public function mergeGuestCartIntoUser(User $user): void
    {
        $guestCart = $this->sessionCart();

        if (! $guestCart) {
            return;
        }

        $userCart = Cart::query()->firstWhere('user_id', $user->id);

        if (! $userCart) {
            $guestCart->update(['user_id' => $user->id]);
            Session::forget(self::SESSION_KEY);

            return;
        }

        $guestCart->items()->with('product')->get()->each(function (CartItem $item) use ($userCart) {
            $existing = $userCart->items()->firstOrNew(['product_id' => $item->product_id]);
            $existing->qty = $this->clamp(($existing->exists ? $existing->qty : 0) + $item->qty, $item->product);
            $existing->save();
        });

        $guestCart->delete();
        Session::forget(self::SESSION_KEY);
    }
}
