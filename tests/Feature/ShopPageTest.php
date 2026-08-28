<?php

namespace Tests\Feature;

use App\Models\Product;
use Database\Seeders\CategorySeeder;
use Database\Seeders\DemoProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ShopPageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(CategorySeeder::class);
        $this->seed(DemoProductSeeder::class);
    }

    public function test_shop_lists_products_paginated(): void
    {
        $this->get(route('shop'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('shop')
                ->has('products.data', 12)
                ->where('products.total', 18)
                ->has('segments', 4));
    }

    public function test_category_filter_narrows_results(): void
    {
        $this->get(route('shop', ['kategoria' => 'przysmaki']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('shop')
                ->where('products.total', 6)
                ->where('filters.kategoria', 'przysmaki'));
    }

    public function test_segment_without_products_yields_empty_result(): void
    {
        $this->get(route('shop', ['segment' => 'kot']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('shop')
                ->where('products.total', 0)
                ->has('products.data', 0));
    }

    public function test_price_sort_uses_current_price(): void
    {
        // Cheapest current price in the seed: Łapka Kurza 200g promo 8,00 zł.
        $this->get(route('shop', ['sort' => 'cena-rosnaco']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('shop')
                ->where('products.data.0.name', 'Łapka Kurza 200g'));
    }

    public function test_inactive_products_are_hidden(): void
    {
        Product::query()->where('slug', 'zwacz-wolowy-500g')->update(['is_active' => false]);

        $this->get(route('shop'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('products.total', 17));
    }
}
