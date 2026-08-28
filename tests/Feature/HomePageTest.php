<?php

namespace Tests\Feature;

use Database\Seeders\CategorySeeder;
use Database\Seeders\DemoProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomePageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(CategorySeeder::class);
        $this->seed(DemoProductSeeder::class);
    }

    public function test_home_renders_bestsellers_in_canvas_order(): void
    {
        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('home')
                ->has('bestsellers', 6)
                ->where('bestsellers.0.name', 'Żwacz Wołowy 500g')
                ->where('bestsellers.1.name', 'Ucho Królika z Sierścią 500g')
                ->where('bestsellers.5.name', 'Penis Wołowy 15 cm'));
    }

    public function test_home_exposes_hits_segments_and_meats(): void
    {
        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('home')
                ->has('hits', 9)
                ->has('segments', 4)
                ->where('segments.0.slug', 'pies')
                ->where('segments.0.childrenCount', 6)
                ->has('meats', 11));
    }

    public function test_hits_carry_promo_prices_for_the_band(): void
    {
        $response = $this->get(route('home'));
        $hits = collect($response->viewData('page')['props']['hits']);

        $this->assertTrue($hits->every(fn (array $hit) => $hit['promoPrice'] !== null && $hit['promoPrice'] < $hit['price']));
    }
}
