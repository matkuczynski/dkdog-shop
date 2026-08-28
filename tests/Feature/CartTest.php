<?php

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\CategorySeeder;
use Database\Seeders\DemoProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Session;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CartTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(CategorySeeder::class);
        $this->seed(DemoProductSeeder::class);
    }

    private function product(string $slug = 'zwacz-wolowy-500g'): Product
    {
        return Product::query()->where('slug', $slug)->firstOrFail();
    }

    public function test_adding_a_product_creates_a_guest_cart_and_updates_the_badge_count(): void
    {
        $product = $this->product();

        $this->post(route('cart.store'), ['product_id' => $product->id, 'qty' => 2])
            ->assertRedirect()
            ->assertSessionHas('success', 'Dodano do koszyka.');

        $this->get(route('cart'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('cart')
                ->where('cart.count', 2)
                ->where('cart.subtotal', 8000)
                ->where('cartCount', 2)
                ->has('cart.items', 1)
                ->where('cart.items.0.product.slug', $product->slug));
    }

    public function test_adding_the_same_product_twice_accumulates_quantity(): void
    {
        $product = $this->product();

        $this->post(route('cart.store'), ['product_id' => $product->id, 'qty' => 1]);
        $this->post(route('cart.store'), ['product_id' => $product->id, 'qty' => 3]);

        $this->get(route('cart'))->assertInertia(fn (Assert $page) => $page
            ->where('cart.count', 4)
            ->has('cart.items', 1));
    }

    public function test_quantity_is_clamped_to_stock_with_a_notice(): void
    {
        $product = $this->product();
        $product->update(['stock' => 3]);

        $response = $this->post(route('cart.store'), ['product_id' => $product->id, 'qty' => 9]);

        $response->assertSessionHas('success', "Maksymalna dostępna ilość produktu „{$product->name}” to 3 szt.");
        $this->get(route('cart'))->assertInertia(fn (Assert $page) => $page->where('cart.count', 3));
    }

    public function test_updating_quantity_and_removing_via_zero(): void
    {
        $product = $this->product();
        $this->post(route('cart.store'), ['product_id' => $product->id, 'qty' => 2]);

        $this->patch(route('cart.update', $product), ['qty' => 5])->assertRedirect();
        $this->get(route('cart'))->assertInertia(fn (Assert $page) => $page->where('cart.count', 5));

        $this->patch(route('cart.update', $product), ['qty' => 0])->assertRedirect();
        $this->get(route('cart'))->assertInertia(fn (Assert $page) => $page->where('cart.count', 0)->has('cart.items', 0));
    }

    public function test_destroy_removes_a_line(): void
    {
        $beefRumen = $this->product();
        $duckPaw = $this->product('lapka-kacza-100g');
        $this->post(route('cart.store'), ['product_id' => $beefRumen->id, 'qty' => 1]);
        $this->post(route('cart.store'), ['product_id' => $duckPaw->id, 'qty' => 1]);

        $this->delete(route('cart.destroy', $beefRumen))->assertRedirect();

        $this->get(route('cart'))->assertInertia(fn (Assert $page) => $page
            ->has('cart.items', 1)
            ->where('cart.items.0.product.slug', $duckPaw->slug));
    }

    public function test_inactive_products_cannot_be_added_and_stale_lines_are_dropped(): void
    {
        $product = $this->product();
        $this->post(route('cart.store'), ['product_id' => $product->id, 'qty' => 1]);

        $product->update(['is_active' => false]);

        $this->post(route('cart.store'), ['product_id' => $product->id, 'qty' => 1])->assertSessionHasErrors('product_id');

        $this->get(route('cart'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('cart.count', 0)
                ->has('cart.items', 0)
                ->where('flash.error', "Usunęliśmy z koszyka niedostępne produkty: {$product->name}."));
    }

    public function test_shipping_method_selection_changes_totals(): void
    {
        $product = $this->product(); // 40,00 zł — below the 149 zł threshold
        $this->post(route('cart.store'), ['product_id' => $product->id, 'qty' => 1]);

        $this->get(route('cart'))->assertInertia(fn (Assert $page) => $page
            ->where('cart.shippingMethod', 'courier')
            ->where('cart.shippingCost', 1490)
            ->where('cart.total', 4000 + 1490));

        $this->patch(route('cart.shipping'), ['method' => 'paczkomat'])->assertRedirect();

        $this->get(route('cart'))->assertInertia(fn (Assert $page) => $page
            ->where('cart.shippingMethod', 'paczkomat')
            ->where('cart.shippingCost', 1190)
            ->where('cart.total', 4000 + 1190));
    }

    public function test_free_shipping_kicks_in_at_the_threshold(): void
    {
        $product = $this->product(); // 40,00 zł
        $this->post(route('cart.store'), ['product_id' => $product->id, 'qty' => 4]); // 160,00 zł

        $this->get(route('cart'))->assertInertia(fn (Assert $page) => $page
            ->where('cart.freeShipping', true)
            ->where('cart.shippingCost', 0)
            ->where('cart.total', 16000)
            ->where('cart.missingToFree', 0));
    }

    public function test_guest_cart_merges_into_user_cart_on_login(): void
    {
        $user = User::factory()->create();
        $userCart = Cart::query()->create(['user_id' => $user->id]);
        $product = $this->product();
        $userCart->items()->create(['product_id' => $product->id, 'qty' => 2]);

        // Build a guest cart in this session, then log in via the real endpoint.
        $this->post(route('cart.store'), ['product_id' => $product->id, 'qty' => 1]);
        $this->post(route('login'), ['email' => $user->email, 'password' => 'password']);

        $this->assertAuthenticatedAs($user);
        $this->assertSame(1, Cart::query()->count());
        $this->assertSame(3, (int) $userCart->fresh()->items()->sum('qty'));
        $this->assertNull(Session::get('cart_id'));
    }
}
