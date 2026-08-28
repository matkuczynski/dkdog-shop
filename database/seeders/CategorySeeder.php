<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    /**
     * The fixed DK DOG category tree (from the live-site mega-menu).
     *
     * @var array<string, list<string>>
     */
    private const TREE = [
        'Pies' => ['Gryzaki', 'Przysmaki', 'Karma sucha', 'Karma mokra', 'Suplementy', 'Akcesoria'],
        'Kot' => ['Gryzaki', 'Przysmaki', 'Karma sucha', 'Karma mokra', 'Suplementy', 'Akcesoria'],
        'Koń' => ['Pasza', 'Suplementy', 'Akcesoria'],
        'Człowiek' => ['Odzież', 'Inne'],
    ];

    public function run(): void
    {
        $segmentPosition = 0;

        foreach (self::TREE as $segmentName => $subcategories) {
            $segment = Category::updateOrCreate(
                ['slug' => Str::slug($segmentName)],
                ['name' => $segmentName, 'parent_id' => null, 'position' => ++$segmentPosition],
            );

            foreach ($subcategories as $index => $subcategoryName) {
                Category::updateOrCreate(
                    ['slug' => Str::slug($segmentName).'-'.Str::slug($subcategoryName)],
                    ['name' => $subcategoryName, 'parent_id' => $segment->id, 'position' => $index + 1],
                );
            }
        }
    }
}
