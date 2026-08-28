<?php

namespace Tests\Feature;

use App\Enums\Tone;
use App\Models\Category;
use App\Models\Product;
use Database\Seeders\CategorySeeder;
use Database\Seeders\DemoProductSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_prices_format_as_polish_zloty(): void
    {
        $product = Product::factory()->create(['price' => 4000, 'promo_price' => null]);

        $this->assertSame('40,00 zł', $product->formatted_price);
        $this->assertNull($product->formatted_promo_price);
    }

    public function test_current_price_prefers_promo(): void
    {
        $regular = Product::factory()->create(['price' => 4000, 'promo_price' => null]);
        $promo = Product::factory()->create(['price' => 2200, 'promo_price' => 2000]);

        $this->assertSame(4000, $regular->currentPrice());
        $this->assertSame(2000, $promo->currentPrice());
        $this->assertSame('20,00 zł', $promo->formatted_promo_price);
    }

    public function test_active_and_hit_scopes_filter_products(): void
    {
        Product::factory()->create();
        Product::factory()->inactive()->create();
        Product::factory()->hit()->create();

        $this->assertSame(2, Product::query()->active()->count());
        $this->assertSame(1, Product::query()->hit()->count());
        $this->assertTrue(Product::query()->hit()->first()->is_hit);
    }

    public function test_product_slugs_are_unique_at_the_database_level(): void
    {
        Product::factory()->create(['slug' => 'zwacz-wolowy-500g']);

        $this->expectException(QueryException::class);

        Product::factory()->create(['slug' => 'zwacz-wolowy-500g']);
    }

    public function test_catalog_seeders_are_idempotent(): void
    {
        $this->seed(CategorySeeder::class);
        $this->seed(DemoProductSeeder::class);
        $this->seed(CategorySeeder::class);
        $this->seed(DemoProductSeeder::class);

        $this->assertSame(4, Category::query()->segments()->count());
        $this->assertSame(17, Category::query()->whereNotNull('parent_id')->count());
        $this->assertSame(38, Product::query()->count());

        $flagship = Product::query()->where('slug', 'zwacz-wolowy-500g')->firstOrFail();
        $this->assertSame('65,00', $flagship->description['sklad_analityczny']['Białko']);
        $this->assertSame(9, Product::query()->hit()->count());
    }

    public function test_band_tone_follows_meat_per_canvas(): void
    {
        $this->seed(CategorySeeder::class);
        $this->seed(DemoProductSeeder::class);

        // The six pairings visible in the Sklep canvas cards.
        $canvasPairs = [
            'zwacz-wolowy-500g' => Tone::Rose,
            'zwacz-jagniecy-500g' => Tone::Slate,
            'ucho-krolika-z-sierscia-500g' => Tone::Sage,
            'szprotka-suszona-200g' => Tone::Powder,
            'skora-wielblada-200g' => Tone::Terra,
            'lapka-kurza-200g' => Tone::Ochre,
        ];

        foreach ($canvasPairs as $slug => $tone) {
            $this->assertSame($tone, Product::query()->where('slug', $slug)->firstOrFail()->tone, $slug);
        }

        // Every meat resolves to a tone; every seeded product got its meat tone.
        foreach (array_keys(config('shop.meats')) as $meat) {
            $this->assertNotNull(Tone::forMeat($meat), $meat);
        }
        $this->assertSame(0, Product::query()->whereNotNull('meat')->get()
            ->filter(fn (Product $p) => $p->tone !== Tone::forMeat($p->meat))->count());
    }

    public function test_gallery_media_generates_conversions(): void
    {
        Storage::fake('public');

        $product = Product::factory()->create();
        $product
            ->addMedia(UploadedFile::fake()->image('zwacz.jpg', 800, 800))
            ->toMediaCollection('gallery');

        $media = $product->getFirstMedia('gallery');

        $this->assertNotNull($media);
        $this->assertTrue($media->hasGeneratedConversion('thumb'));
        $this->assertTrue($media->hasGeneratedConversion('card'));
        $this->assertTrue($media->hasGeneratedConversion('zoom'));
    }
}
