<?php

namespace Database\Factories;

use App\Enums\Tone;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    public function definition(): array
    {
        $base = fake()->randomElement(['Żwacz Wołowy', 'Skóra Jagnięca', 'Szprotka Suszona', 'Ucho Królika', 'Kostka MIDI']);
        $weight = fake()->randomElement(['100g', '200g', '500g']);
        $name = "{$base} {$weight}";

        return [
            'category_id' => Category::factory(),
            'name' => $name,
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(1, 99999),
            'price' => fake()->numberBetween(500, 5000),
            'promo_price' => null,
            'tone' => fake()->randomElement(Tone::cases()),
            'badge' => null,
            'description' => null,
            'stock' => fake()->numberBetween(0, 50),
            'is_active' => true,
            'is_hit' => false,
        ];
    }

    public function onPromo(): static
    {
        return $this->state(fn (array $attributes) => [
            'promo_price' => max(100, (int) round($attributes['price'] * 0.8)),
            'badge' => 'PROMOCJA',
        ]);
    }

    public function hit(): static
    {
        return $this->state(fn () => ['is_hit' => true, 'badge' => 'HIT']);
    }

    public function inactive(): static
    {
        return $this->state(fn () => ['is_active' => false]);
    }
}
