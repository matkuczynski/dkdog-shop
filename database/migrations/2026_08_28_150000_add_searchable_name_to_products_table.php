<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            // Diacritics-stripped lowercase name ("Żwacz Wołowy" -> "zwacz wolowy"),
            // maintained by the model's saving hook; enables accent-insensitive search.
            $table->string('searchable_name')->nullable()->after('slug')->index();
        });

        DB::table('products')->select('id', 'name')->orderBy('id')->chunkById(200, function ($products) {
            foreach ($products as $product) {
                DB::table('products')
                    ->where('id', $product->id)
                    ->update(['searchable_name' => Str::lower(Str::ascii($product->name))]);
            }
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('searchable_name');
        });
    }
};
