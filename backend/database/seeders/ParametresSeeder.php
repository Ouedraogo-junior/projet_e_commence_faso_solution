<?php

namespace Database\Seeders;

use App\Models\Parametre;
use Illuminate\Database\Seeder;

class ParametresSeeder extends Seeder
{
    public function run(): void
    {
        // Durée par défaut de réservation du stock avant expiration automatique
        // de la commande (en minutes). Modifiable depuis le backoffice.
        Parametre::set('duree_reservation_minutes', 120);

        // ⚠️ À configurer avec le vrai numéro du vendeur avant mise en production
        // (format international sans "+", ex: "22670000000" pour le Burkina Faso).
        Parametre::set('numero_whatsapp', '');

        // Numéros Mobile Money du vendeur, pour les instructions de paiement
        // envoyées à l'acheteur. Vides par défaut, à configurer dans Paramètres.
        Parametre::set('numero_orange_money', '');
        Parametre::set('numero_moov_money', '');
        Parametre::set('numero_wave', '');
    }
}