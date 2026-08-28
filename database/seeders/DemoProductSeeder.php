<?php

namespace Database\Seeders;

use App\Enums\Tone;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Real DK DOG products (names and prices verbatim from dkdog.pl, 2026-08).
 * Prices in grosze. Replaced/extended by the full WooCommerce import (Unit 6).
 */
class DemoProductSeeder extends Seeder
{
    private const GRYZAKI = [
        // [name, price, promo_price, is_hit]
        ['Żwacz Wołowy 500g', 4000, null, false],
        ['Ucho Królika z Sierścią 500g', 4500, null, false],
        ['Żwacz Jagnięcy 500g', 4500, null, false],
        ['Penis Barani 150g', 2700, null, false],
        ['Penis Wołowy 15 cm', 2200, null, false],
        ['Skóra Królika 100g', 1300, 1000, true],
        ['Skóra wielbłąda 200g', 1600, 1400, true],
        ['Łapka Kurza 200g', 900, 800, true],
        ['Żwacz Wołowy 200g', 1600, 1400, true],
        ['Skóra Jagnięca 100g', 1100, null, false],
        ['Kostka MIDI królik 100g', 1500, null, false],
        ['Kostka MIDI jagnięcina 100g', 1500, null, false],
    ];

    private const PRZYSMAKI = [
        ['Szprotka Suszona 200g', 2200, 2000, false],
        ['Szprotka Suszona 500g', 4500, 4000, true],
        ['Mini Talarki Dorsz Śledź 100g', 1400, 1000, true],
        ['Mini Talarki Dorsz Makrela 100g', 1400, 1000, true],
        ['Mini Talarki Dorsz Flądra 100g', 1400, 1000, true],
        ['Śledź Suszony 100g', 1400, 1200, true],
    ];

    private const ZWACZ_DESCRIPTION = [
        'opis' => 'Żwacze wołowe są nie tylko smaczną przekąską, ale także mogą pełnić istotną rolę w utrzymaniu zdrowia i dobrej kondycji psa. Bogata zawartość białka sprawia, że jest to świetny sposób na zaspokojenie ich naturalnej potrzeby oraz wspieranie zdrowego rozwoju mięśni. Regularnie podawane żwacze mogą pomóc uzupełnić niedobory, przywrócić równowagę w układzie pokarmowym i usprawnić perystaltykę jelit.',
        'sklad' => '100% wołowina',
        'sklad_analityczny' => [
            'Białko' => '65,00',
            'Tłuszcz' => '23,00',
            'Wilgotność' => '12,00',
            'Popiół surowy' => '3,50',
        ],
        'karmienie' => 'Podawać gryzak/przysmak wyłącznie pod nadzorem opiekuna. Wybierz rozmiar odpowiedni do wielkości Twojego psa, aby zapobiec zadławieniu. Należy zapewnić stały dostęp do wody. Produkt paszowy dla psów, nie do spożycia dla ludzi.',
        'przechowywanie' => 'Przechowywać w suchym, chłodnym miejscu bez dostępu do promieni słonecznych. Po otwarciu szczelnie zamykać opakowanie do ponownego użycia. Produkt należy spożyć do 12 miesięcy od daty produkcji.',
    ];

    public function run(): void
    {
        $gryzaki = Category::where('slug', 'pies-gryzaki')->firstOrFail();
        $przysmaki = Category::where('slug', 'pies-przysmaki')->firstOrFail();

        $this->seedProducts(self::GRYZAKI, $gryzaki, Tone::Rose);
        $this->seedProducts(self::PRZYSMAKI, $przysmaki, Tone::Terra);
    }

    /**
     * @param  list<array{0: string, 1: int, 2: ?int, 3: bool}>  $products
     */
    private function seedProducts(array $products, Category $category, Tone $tone): void
    {
        foreach ($products as [$name, $price, $promoPrice, $isHit]) {
            Product::updateOrCreate(
                ['slug' => Str::slug($name)],
                [
                    'category_id' => $category->id,
                    'name' => $name,
                    'price' => $price,
                    'promo_price' => $promoPrice,
                    'tone' => $tone,
                    'badge' => $isHit ? 'HIT' : null,
                    'description' => $name === 'Żwacz Wołowy 500g' ? self::ZWACZ_DESCRIPTION : null,
                    'stock' => 25,
                    'is_active' => true,
                    'is_hit' => $isHit,
                ],
            );
        }
    }
}
