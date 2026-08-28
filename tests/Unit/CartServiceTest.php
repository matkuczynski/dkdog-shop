<?php

namespace Tests\Unit;

use App\Models\Product;
use App\Services\Cart\CartService;
use Database\Seeders\CategorySeeder;
use Database\Seeders\DemoProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CartServiceTest extends TestCase
{
    use RefreshDatabase;

    private CartService $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(CategorySeeder::class);
        $this->seed(DemoProductSeeder::class);
        $this->service = app(CartService::class);
    }

    public function test_payload_totals_at_the_free_shipping_boundary(): void
    {
        // Tchawica Wołowa 150g = 10,00 zł -> 14 szt. = 140,00 zł (below 149), 15 szt. = 150,00 zł (above).
        $product = Product::query()->where('slug', 'tchawica-wolowa-150g')->firstOrFail();
        $product->update(['stock' => 50]);

        $this->service->add($product, 14);
        $payload = $this->service->payload();
        $this->assertFalse($payload['freeShipping']);
        $this->assertSame(1490, $payload['shippingCost']);
        $this->assertSame(14000 + 1490, $payload['total']);
        $this->assertSame(900, $payload['missingToFree']);
        $this->assertSame(94, $payload['progressPct']);

        $this->service->add($product, 1);
        $payload = $this->service->payload();
        $this->assertTrue($payload['freeShipping']);
        $this->assertSame(0, $payload['shippingCost']);
        $this->assertSame(15000, $payload['total']);
    }

    public function test_promo_prices_drive_line_totals(): void
    {
        // Łapka Kurza 200g: 9,00 promo 8,00.
        $product = Product::query()->where('slug', 'lapka-kurza-200g')->firstOrFail();

        $this->service->add($product, 3);
        $payload = $this->service->payload();

        $this->assertSame(2400, $payload['subtotal']);
        $this->assertSame(800, $payload['items'][0]['unitPrice']);
    }

    public function test_count_ignores_products_that_went_inactive(): void
    {
        $product = Product::query()->where('slug', 'zwacz-wolowy-500g')->firstOrFail();
        $this->service->add($product, 2);

        $this->assertSame(2, $this->service->count());

        $product->update(['is_active' => false]);

        $this->assertSame(0, $this->service->count());
    }

    public function test_empty_cart_payload_is_all_zeroes(): void
    {
        $payload = $this->service->payload();

        $this->assertSame(0, $payload['count']);
        $this->assertSame(0, $payload['subtotal']);
        $this->assertSame(0, $payload['shippingCost']);
        $this->assertSame(0, $payload['total']);
    }
}
