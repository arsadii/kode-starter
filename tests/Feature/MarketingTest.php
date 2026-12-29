<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('home page renders for guests and authenticated users', function () {
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('home'));

    $this->actingAs(User::factory()->create())
        ->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('home'));
});

test('pricing page renders for guests and authenticated users', function () {
    $this->get(route('pricing'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('pricing'));

    $this->actingAs(User::factory()->create())
        ->get(route('pricing'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('pricing'));
});

test('design system page renders for guests', function () {
    $this->get(route('design-system'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('design-system'));
});
