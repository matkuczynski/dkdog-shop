<?php

namespace Tests\Feature;

use App\Models\Product;
use Database\Seeders\CategorySeeder;
use Database\Seeders\DemoProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProductPageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(CategorySeeder::class);
        $this->seed(DemoProductSeeder::class);
    }

    public function test_product_page_renders_with_sections_and_unit_price(): void
    {
        $this->get(route('product', 'zwacz-wolowy-500g'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('product')
                ->where('product.name', 'Żwacz Wołowy 500g')
                ->where('product.pricePer100g', '8,00 zł / 100 g')
                ->where('product.description.sklad', '100% wołowina')
                ->where('product.meat.label', 'Wołowina')
                ->where('product.category.segment.slug', 'pies'));
    }

    public function test_similar_products_share_the_subcategory_and_exclude_self(): void
    {
        $this->get(route('product', 'zwacz-wolowy-500g'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('product')
                ->has('similar', 4)
                ->where('similar.0.categoryName', 'Gryzaki')
                ->missing('similar.0.description')
                ->etc());

        $response = $this->get(route('product', 'zwacz-wolowy-500g'));
        $similarSlugs = collect($response->viewData('page')['props']['similar'])->pluck('slug');
        $this->assertFalse($similarSlugs->contains('zwacz-wolowy-500g'));
    }

    public function test_unknown_and_inactive_products_return_404(): void
    {
        $this->get('/produkt/nie-istnieje')->assertNotFound();

        Product::query()->where('slug', 'zwacz-wolowy-500g')->update(['is_active' => false]);
        $this->get(route('product', 'zwacz-wolowy-500g'))->assertNotFound();
    }

    public function test_product_without_grams_has_no_unit_price(): void
    {
        $this->get(route('product', 'penis-wolowy-15-cm'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('product')
                ->where('product.pricePer100g', null));
    }
}
