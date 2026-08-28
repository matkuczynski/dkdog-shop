<?php

namespace Tests\Feature;

use App\Models\Product;
use Database\Seeders\CategorySeeder;
use Database\Seeders\DemoProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SearchTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(CategorySeeder::class);
        $this->seed(DemoProductSeeder::class);
    }

    public function test_suggest_matches_from_a_single_character(): void
    {
        $response = $this->getJson(route('search.suggest', ['q' => 'ż']))->assertOk();

        $this->assertGreaterThan(0, count($response->json('results')));
    }

    public function test_suggest_is_diacritics_insensitive(): void
    {
        $response = $this->getJson(route('search.suggest', ['q' => 'zwacz']))->assertOk();

        $names = collect($response->json('results'))->pluck('name');
        $this->assertTrue($names->contains('Żwacz Wołowy 500g'));
        // Prefix matches rank before mid-word matches.
        $this->assertStringStartsWith('Żwacz', $names->first());
    }

    public function test_suggest_matches_meat_terms(): void
    {
        $names = collect($this->getJson(route('search.suggest', ['q' => 'kaczka']))->json('results'))->pluck('name');

        $this->assertTrue($names->contains('Łapka Kacza 100g'));
    }

    public function test_suggest_limits_results_and_reports_full_total(): void
    {
        $response = $this->getJson(route('search.suggest', ['q' => 'a']))->assertOk();

        $this->assertLessThanOrEqual(8, count($response->json('results')));
        $this->assertGreaterThan(8, $response->json('total'));
    }

    public function test_suggest_excludes_inactive_and_handles_empty_query(): void
    {
        Product::query()->where('slug', 'zwacz-wolowy-500g')->update(['is_active' => false]);

        $names = collect($this->getJson(route('search.suggest', ['q' => 'zwacz wolowy']))->json('results'))->pluck('name');
        $this->assertFalse($names->contains('Żwacz Wołowy 500g'));

        $this->getJson(route('search.suggest', ['q' => '  ']))
            ->assertOk()
            ->assertExactJson(['results' => [], 'total' => 0]);
    }

    public function test_shop_page_filters_by_search_term(): void
    {
        $this->get(route('shop', ['szukaj' => 'szprotka']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('shop')
                ->where('products.total', 2)
                ->where('filters.szukaj', 'szprotka'));
    }
}
