<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ShopController extends Controller
{
    public function index(Request $request): Response
    {
        $segment = $request->query('segment');
        $category = $request->query('category');
        $meat = $request->query('meat');
        $search = trim((string) $request->query('search', '')) ?: null;
        $sort = $request->query('sort');

        $products = Product::query()
            ->active()
            ->with(['category:id,name,slug,parent_id', 'media'])
            ->when($segment, fn ($query) => $query->whereHas(
                'category.parent',
                fn ($q) => $q->where('slug', $segment),
            ))
            ->when($category, fn ($query) => $query->whereHas(
                'category',
                fn ($q) => $q->where('slug', 'like', "%-{$category}"),
            ))
            ->when($meat, fn ($query) => $query->where('meat', $meat))
            ->when($search, fn ($query) => $query->search($search))
            ->when(
                $sort === 'cena-rosnaco',
                fn ($query) => $query->orderByRaw('COALESCE(promo_price, price) asc'),
            )
            ->when(
                $sort === 'cena-malejaco',
                fn ($query) => $query->orderByRaw('COALESCE(promo_price, price) desc'),
            )
            ->when(! in_array($sort, ['cena-rosnaco', 'cena-malejaco'], true), fn ($query) => $query->latest('id'))
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Product $product) => $product->toCard());

        return Inertia::render('shop', [
            'products' => $products,
            'segments' => Category::query()
                ->segments()
                ->with('children:id,name,slug,parent_id')
                ->get(['id', 'name', 'slug'])
                ->map(fn (Category $s) => [
                    'name' => $s->name,
                    'slug' => $s->slug,
                    'children' => $s->children->map(fn (Category $c) => [
                        'name' => $c->name,
                        // Filter key: subcategory slug without the segment prefix ("pies-gryzaki" → "gryzaki").
                        'key' => str($c->slug)->after("{$s->slug}-")->toString(),
                    ]),
                ]),
            'filters' => [
                'segment' => $segment,
                'category' => $category,
                'meat' => $meat,
                'search' => $search,
                'sort' => $sort,
            ],
            'activeMeatLabel' => $meat ? (config('shop.meats')[$meat] ?? null) : null,
        ]);
    }
}
