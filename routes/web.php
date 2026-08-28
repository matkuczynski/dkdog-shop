<?php

use App\Http\Controllers\CartController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\ShopController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', [HomeController::class, 'index'])->name('home');

Route::get('/sklep', [ShopController::class, 'index'])->name('shop');
Route::get('/szukaj', [SearchController::class, 'suggest'])
    ->middleware('throttle:60,1')
    ->name('search.suggest');
Route::get('/produkt/{product:slug}', [ProductController::class, 'show'])->name('product');

Route::get('/koszyk', [CartController::class, 'show'])->name('cart');
Route::post('/koszyk', [CartController::class, 'store'])->name('cart.store');
Route::patch('/koszyk/dostawa', [CartController::class, 'shipping'])->name('cart.shipping');
Route::patch('/koszyk/{product:slug}', [CartController::class, 'update'])->name('cart.update');
Route::delete('/koszyk/{product:slug}', [CartController::class, 'destroy'])->name('cart.destroy');

Route::get('/kontakt', [ContactController::class, 'show'])->name('contact');
Route::post('/kontakt', [ContactController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('contact.store');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
