<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('unverified users can access settings pages', function () {
    $user = User::factory()->unverified()->create();

    $this->actingAs($user)->get(route('profile.edit'))->assertOk();
    $this->actingAs($user)->get(route('appearance.edit'))->assertOk();
});

test('guests are redirected away from settings pages', function () {
    $this->get(route('profile.edit'))->assertRedirect(route('login'));
    $this->get(route('appearance.edit'))->assertRedirect(route('login'));
});
