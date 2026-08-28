<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class SearchController extends Controller
{
    /**
     * Typeahead suggestions for the header search overlay.
     * Live from the first typed character; prefix matches rank first.
     */
    public function suggest(Request $request): JsonResponse
    {
        $term = trim((string) $request->query('q', ''));

        if ($term === '') {
            return response()->json(['results' => [], 'total' => 0]);
        }

        $base = Product::query()->active()->search($term);

        $normalized = Str::lower(Str::ascii($term));

        $results = (clone $base)
            ->with(['category:id,name,slug,parent_id', 'media'])
            ->orderByRaw('CASE WHEN searchable_name LIKE ? THEN 0 ELSE 1 END', ["{$normalized}%"])
            ->orderBy('name')
            ->limit(8)
            ->get()
            ->map(fn (Product $product) => $product->toCard());

        return response()->json([
            'results' => $results,
            'total' => $base->count(),
        ]);
    }
}
