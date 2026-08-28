<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function show(Product $product): Response
    {
        abort_unless($product->is_active, 404);

        $product->load(['category.parent', 'media']);

        $similar = Product::query()
            ->active()
            ->where('category_id', $product->category_id)
            ->whereKeyNot($product->getKey())
            ->with(['category:id,name,slug,parent_id', 'media'])
            ->latest('id')
            ->limit(4)
            ->get()
            ->map(fn (Product $p) => [
                'id' => $p->id,
                'name' => $p->name,
                'slug' => $p->slug,
                'price' => $p->price,
                'promoPrice' => $p->promo_price,
                'tone' => $p->tone->value,
                'badge' => $p->badge,
                'stock' => $p->stock,
                'categoryName' => $p->category->name,
                'image' => $p->getFirstMediaUrl('gallery', 'card') ?: null,
            ]);

        return Inertia::render('product', [
            'product' => [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'price' => $product->price,
                'promoPrice' => $product->promo_price,
                'tone' => $product->tone->value,
                'badge' => $product->badge,
                'stock' => $product->stock,
                'description' => $product->description,
                'pricePer100g' => $this->pricePer100g($product),
                'meat' => $product->meat ? ['value' => $product->meat, 'label' => $product->meatLabel()] : null,
                'category' => [
                    'name' => $product->category->name,
                    'key' => str($product->category->slug)->after('-')->toString(),
                    'segment' => $product->category->parent?->only(['name', 'slug']),
                ],
                'images' => [
                    'main' => $product->getFirstMediaUrl('gallery', 'zoom') ?: null,
                    'thumbs' => $product->getMedia('gallery')->map(fn ($m) => $m->getUrl('thumb'))->values(),
                ],
            ],
            'similar' => $similar,
        ]);
    }

    /** Formatted price per 100 g (grosze math), when the weight is parseable from the name. */
    private function pricePer100g(Product $product): ?string
    {
        if (! preg_match('/(\d+(?:[.,]\d+)?)\s*(g|kg)$/iu', trim($product->name), $matches)) {
            return null;
        }

        $grams = (float) str_replace(',', '.', $matches[1]) * (strtolower($matches[2]) === 'kg' ? 1000 : 1);

        if ($grams < 1) {
            return null;
        }

        return Product::formatGrosze((int) round($product->currentPrice() * 100 / $grams)).' / 100 g';
    }
}
