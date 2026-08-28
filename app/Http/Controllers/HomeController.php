<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * "Psie Bestsellery" — the six products the home canvas shows, in canvas
     * order (source: copy-dkdog.md, verbatim from dkdog.pl). Becomes an
     * admin-managed flag in Unit 17.
     */
    private const BESTSELLER_SLUGS = [
        'zwacz-wolowy-500g',
        'ucho-krolika-z-sierscia-500g',
        'szprotka-suszona-200g',
        'zwacz-jagniecy-500g',
        'penis-barani-150g',
        'penis-wolowy-15-cm',
    ];

    public function index(): Response
    {
        $bestsellers = Product::query()
            ->active()
            ->whereIn('slug', self::BESTSELLER_SLUGS)
            ->with(['category:id,name,slug,parent_id', 'media'])
            ->get()
            ->sortBy(fn (Product $p) => array_search($p->slug, self::BESTSELLER_SLUGS, true))
            ->values()
            ->map(fn (Product $p) => $p->toCard());

        $hits = Product::query()
            ->active()
            ->hit()
            ->with(['category:id,name,slug,parent_id', 'media'])
            ->orderBy('name')
            ->get()
            ->map(fn (Product $p) => $p->toCard());

        return Inertia::render('home', [
            'bestsellers' => $bestsellers,
            'hits' => $hits,
            'segments' => Category::query()
                ->segments()
                ->withCount('children')
                ->get(['id', 'name', 'slug'])
                ->map(fn (Category $s) => [
                    'name' => $s->name,
                    'slug' => $s->slug,
                    'childrenCount' => $s->children_count,
                ]),
            'meats' => collect(config('shop.meats'))
                ->map(fn (string $label, string $value) => ['value' => $value, 'label' => $label])
                ->values(),
        ]);
    }
}
