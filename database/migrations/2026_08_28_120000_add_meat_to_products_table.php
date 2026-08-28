<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            // Meat type slug (config/shop.php "meats" holds the labels).
            // Plain string, not an enum: the Woo import may bring new meats.
            $table->string('meat', 30)->nullable()->after('tone')->index();
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('meat');
        });
    }
};
