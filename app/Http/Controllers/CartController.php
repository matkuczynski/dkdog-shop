<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Services\Cart\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function __construct(private readonly CartService $cart) {}

    public function show(): Response
    {
        $payload = $this->cart->payload();

        if ($payload['dropped'] !== []) {
            session()->now('error', 'Usunęliśmy z koszyka niedostępne produkty: '.implode(', ', $payload['dropped']).'.');
        }

        return Inertia::render('cart', [
            'cart' => $payload,
            'shippingMethods' => collect(config('shop.shipping_methods'))
                ->map(fn (array $method, string $key) => ['key' => $key, 'label' => $method['label'], 'price' => $method['price']])
                ->values(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', Rule::exists('products', 'id')->where('is_active', true)],
            'qty' => ['required', 'integer', 'min:1', 'max:99'],
        ], [], ['product_id' => 'produkt', 'qty' => 'ilość']);

        $product = Product::query()->findOrFail($validated['product_id']);
        $clampNotice = $this->cart->add($product, (int) $validated['qty']);

        return back()->with('success', $clampNotice ?? 'Dodano do koszyka.');
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate(['qty' => ['required', 'integer', 'min:0', 'max:99']]);

        $this->cart->updateQty($product, (int) $validated['qty']);

        return back();
    }

    public function destroy(Product $product): RedirectResponse
    {
        $this->cart->remove($product);

        return back();
    }

    public function shipping(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'method' => ['required', Rule::in(array_keys(config('shop.shipping_methods')))],
        ]);

        $this->cart->setShippingMethod($validated['method']);

        return back();
    }
}
