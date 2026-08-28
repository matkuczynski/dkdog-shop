<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            // All amounts are integer grosze — never floats.
            $table->unsignedInteger('price');
            $table->unsignedInteger('promo_price')->nullable();
            $table->string('tone', 10);
            $table->string('badge', 30)->nullable();
            $table->json('description')->nullable();
            $table->unsignedInteger('stock')->default(0);
            $table->boolean('is_active')->default(true);
            $table->boolean('is_hit')->default(false);
            $table->unsignedBigInteger('woo_id')->nullable()->unique();
            $table->timestamps();

            $table->index(['is_active', 'category_id']);
            $table->index('is_hit');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
