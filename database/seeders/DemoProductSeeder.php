<?php

namespace Database\Seeders;

use App\Enums\Tone;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Real DK DOG products — names, prices, promos, and meat taxonomy verbatim
 * from dkdog.pl (WooCommerce Store API snapshot in database/data/, 2026-08-28).
 * Prices in grosze. Replaced/extended by the full import (Unit 6).
 */
class DemoProductSeeder extends Seeder
{
    /**
     * Rows: [name, price, promo_price, is_hit, meat, cat gryzaki|przysmaki, badge]
     * At least two products per meat type (user requirement, 2026-08-28).
     *
     * @var list<array{0: string, 1: int, 2: ?int, 3: bool, 4: ?string, 5: string, 6: ?string}>
     */
    private const PRODUCTS = [
        // Order interleaves meats so the default "Nowości" listing (newest
        // first = bottom of this list) shows the canvas-style color mix.
        // Live site files "barani" under Jagnięcina.
        ['Żwacz Wołowy 500g', 4000, null, false, 'wolowina', 'gryzaki', null],
        ['Żwacz Jagnięcy 500g', 4500, null, false, 'jagniecina', 'gryzaki', null],
        ['Ucho Królika z Sierścią 500g', 4500, null, false, 'krolik', 'gryzaki', null],
        ['Łapka Kurza 200g', 900, 800, true, 'drob', 'gryzaki', 'HIT'],
        ['Szprotka Suszona 200g', 2200, 2000, false, 'ryba', 'przysmaki', null],
        ['Ścięgno Konia 200g', 4000, null, false, 'konina', 'gryzaki', 'NOWOŚĆ'],
        ['Ucho Wieprzowe 2szt', 1100, null, false, 'wieprzowina', 'gryzaki', null],
        ['Ucho Kozy 100g', 1800, null, false, 'koza', 'gryzaki', null],
        ['Skóra Jelenia 200g', 2100, null, false, 'dziczyzna', 'gryzaki', null],
        ['Łapka Kacza 100g', 700, null, false, 'kaczka', 'gryzaki', null],
        ['Śledź Suszony 100g', 1400, 1200, true, 'ryba', 'przysmaki', 'HIT'],
        ['Skóra wielbłąda 200g', 1600, 1400, true, 'wielblad', 'gryzaki', 'HIT'],
        ['Penis Wołowy 15 cm', 2200, null, false, 'wolowina', 'gryzaki', null],
        ['Penis Barani 150g', 2700, null, false, 'jagniecina', 'gryzaki', null],
        ['Skóra Królika 100g', 1300, 1000, true, 'krolik', 'gryzaki', 'HIT'],
        ['Łapka Kurza 500g', 2100, null, false, 'drob', 'gryzaki', null],
        ['Mini Talarki Dorsz Makrela 100g', 1400, 1000, true, 'ryba', 'przysmaki', 'HIT'],
        ['Serce Konia 200g', 2600, null, false, 'konina', 'gryzaki', null],
        ['Tchawica Wołowa 150g', 1000, null, false, 'wolowina', 'gryzaki', null],
        ['Skóra Jagnięca 100g', 1100, null, false, 'jagniecina', 'gryzaki', null],
        ['Kostka MIDI jagnięcina 100g', 1500, null, false, 'jagniecina', 'gryzaki', null],
        ['Mini Talarki Dorsz Flądra 100g', 1400, 1000, true, 'ryba', 'przysmaki', 'HIT'],
        ['Wątroba Wołowa 200g', 1100, null, false, 'wolowina', 'gryzaki', null],
        ['Płuco Jagnięce 100g', 1200, null, false, 'jagniecina', 'gryzaki', null],
        ['Ringo ze Skóry Łososia 200g', 2600, null, false, 'ryba', 'gryzaki', null],
        ['Żwacz Wołowy 200g', 1600, 1400, true, 'wolowina', 'gryzaki', 'HIT'],
        ['Mini Talarki Dorsz Śledź 100g', 1400, 1000, true, 'ryba', 'przysmaki', 'HIT'],
        ['Chrząstka Wołowa 500g', 2600, null, false, 'wolowina', 'gryzaki', null],
        ['Ucho Jagnięce 100g', 1500, null, false, 'jagniecina', 'gryzaki', null],
        ['Kostka MIDI królik 100g', 1500, null, false, 'krolik', 'gryzaki', null],
        ['Łapka Kacza 500g', 3000, null, false, 'kaczka', 'gryzaki', null],
        ['Skóra Konia 200g', 2200, null, false, 'konina', 'gryzaki', null],
        ['Skóra Dzika 200g', 1700, null, false, 'dziczyzna', 'gryzaki', null],
        ['Ucho Wieprzowe Środkowe 300g', 1800, null, false, 'wieprzowina', 'gryzaki', null],
        ['Skóra Kozy 100g', 1100, null, false, 'koza', 'gryzaki', null],
        ['Skóra wielbłąda 500g', 3600, null, false, 'wielblad', 'gryzaki', null],
        ['Szprotka Suszona 500g', 4500, 4000, true, 'ryba', 'przysmaki', 'HIT'],
        ['Krewetki 100g', 2200, null, false, 'ryba', 'przysmaki', null],
    ];

    private const FLAGSHIP_DESCRIPTION = [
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
        $categories = [
            'gryzaki' => Category::where('slug', 'pies-gryzaki')->firstOrFail(),
            'przysmaki' => Category::where('slug', 'pies-przysmaki')->firstOrFail(),
        ];
        // Meat drives the band color (canvas mapping); subcategory is the fallback
        // for future meatless products (karmy, akcesoria).
        $fallbackTones = ['gryzaki' => Tone::Rose, 'przysmaki' => Tone::Terra];

        foreach (self::PRODUCTS as [$name, $price, $promoPrice, $isHit, $meat, $cat, $badge]) {
            Product::updateOrCreate(
                ['slug' => Str::slug($name)],
                [
                    'category_id' => $categories[$cat]->id,
                    'name' => $name,
                    'price' => $price,
                    'promo_price' => $promoPrice,
                    'tone' => Tone::forMeat($meat) ?? $fallbackTones[$cat],
                    'meat' => $meat,
                    'badge' => $badge,
                    'description' => $name === 'Żwacz Wołowy 500g' ? self::FLAGSHIP_DESCRIPTION : null,
                    'stock' => 25,
                    'is_active' => true,
                    'is_hit' => $isHit,
                ],
            );
        }
    }
}
