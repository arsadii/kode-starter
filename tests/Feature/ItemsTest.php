<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ItemsTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_from_items_routes(): void
    {
        $this->get(route('items.index'))->assertRedirect(route('login'));
        $this->get(route('items.show', 'ITM-001'))->assertRedirect(route('login'));
    }

    public function test_verified_users_can_visit_items_routes(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('items.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('dashboard/items/index'));

        $this->actingAs($user)
            ->get(route('items.show', 'ITM-001'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('dashboard/items/show')->where('id', 'ITM-001'));
    }

    public function test_unverified_users_can_visit_items_routes(): void
    {
        $user = User::factory()->unverified()->create();

        $this->actingAs($user)->get(route('items.index'))->assertOk();
        $this->actingAs($user)->get(route('items.show', 'ITM-001'))->assertOk();
        $this->actingAs($user)->get(route('items.show', 'unknown-id'))->assertOk();
    }
}
