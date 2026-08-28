<?php

namespace App\Models;

use App\Enums\Tone;
use Database\Factories\ProductFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;
use Spatie\Image\Enums\Fit;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class Product extends Model implements HasMedia
{
    /** @use HasFactory<ProductFactory> */
    use HasFactory;

    use InteractsWithMedia;

    protected $fillable = [
        'category_id', 'name', 'slug', 'price', 'promo_price', 'tone', 'meat',
        'badge', 'description', 'stock', 'is_active', 'is_hit', 'woo_id',
    ];

    public function meatLabel(): ?string
    {
        return $this->meat ? (config('shop.meats')[$this->meat] ?? null) : null;
    }

    /**
     * The card payload shared by every product listing (Sklep, Home, similar).
     * Requires `category` (and ideally `media`) to be eager-loaded.
     *
     * @return array<string, mixed>
     */
    public function toCard(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'price' => $this->price,
            'promoPrice' => $this->promo_price,
            'tone' => $this->tone->value,
            'meat' => $this->meat,
            'badge' => $this->badge,
            'stock' => $this->stock,
            'categoryName' => $this->category->name,
            'image' => $this->getFirstMediaUrl('gallery', 'card') ?: null,
        ];
    }

    protected function casts(): array
    {
        return [
            'description' => 'array',
            'is_active' => 'boolean',
            'is_hit' => 'boolean',
            'tone' => Tone::class,
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    protected static function booted(): void
    {
        static::saving(function (Product $product) {
            $product->searchable_name = Str::lower(Str::ascii($product->name));
        });
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /** Accent-insensitive name/meat search ("zwacz" finds "Żwacz"). */
    public function scopeSearch(Builder $query, string $term): Builder
    {
        $normalized = Str::lower(Str::ascii(trim($term)));

        return $query->where(fn (Builder $q) => $q
            ->where('searchable_name', 'like', "%{$normalized}%")
            ->orWhere('meat', 'like', "%{$normalized}%"));
    }

    public function scopeHit(Builder $query): Builder
    {
        return $query->where('is_hit', true);
    }

    /** Price the customer pays right now, in grosze. */
    public function currentPrice(): int
    {
        return $this->promo_price ?? $this->price;
    }

    protected function formattedPrice(): Attribute
    {
        return Attribute::get(fn (): string => self::formatPrice($this->price));
    }

    protected function formattedPromoPrice(): Attribute
    {
        return Attribute::get(fn (): ?string => $this->promo_price === null ? null : self::formatPrice($this->promo_price));
    }

    /** Format an amount given in grosze (PLN minor units) as "40,00 zł". */
    public static function formatPrice(int $amount): string
    {
        return number_format($amount / 100, 2, ',', ' ').' zł';
    }

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('gallery');
    }

    public function registerMediaConversions(?Media $media = null): void
    {
        $this->addMediaConversion('thumb')->fit(Fit::Crop, 300, 300)->nonQueued();
        $this->addMediaConversion('card')->fit(Fit::Crop, 600, 600)->nonQueued();
        $this->addMediaConversion('zoom')->fit(Fit::Contain, 1280, 1280)->nonQueued();
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
