<?php

use App\Http\Controllers\Auth\GoogleController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::inertia('/', 'home')->name('home');
Route::inertia('pricing', 'pricing')->name('pricing');
Route::inertia('design-system', 'design-system')->name('design-system');

Route::post('auth/google', [GoogleController::class, 'store'])
    ->middleware('throttle:6,1')
    ->name('auth.google');

Route::middleware(['auth'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    Route::inertia('dashboard/items', 'dashboard/items/index')->name('items.index');

    Route::get('dashboard/items/{id}', function (string $id) {
        return Inertia::render('dashboard/items/show', ['id' => $id]);
    })->name('items.show');
});

require __DIR__.'/settings.php';
