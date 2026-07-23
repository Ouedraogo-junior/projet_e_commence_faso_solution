<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // ⚠️ Change le pseudo et le mot de passe avant tout déploiement réel.
        User::updateOrCreate(
            ['pseudo' => 'admin'],
            [
                'name' => 'Vendeur',
                'password' => Hash::make('change-moi'),
            ]
        );
    }
}