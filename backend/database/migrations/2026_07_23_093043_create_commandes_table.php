<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('commandes', function (Blueprint $table) {
            $table->id();
            $table->string('reference')->unique();
            $table->string('nom_client')->nullable();
            $table->string('telephone_client');
            // Quartier/adresse en texte libre, saisi par l'acheteur (pas de calcul
            // automatique de frais — hors périmètre CDC v1, voir section 4.2).
            $table->string('localisation')->nullable();
            $table->decimal('montant_sous_total', 10, 2);
            // Saisis manuellement par le vendeur (pas de calcul automatique).
            $table->decimal('frais_livraison', 10, 2)->default(0);
            $table->decimal('montant_total', 10, 2);
            $table->enum('statut', ['en_attente', 'confirmee', 'expiree', 'annulee'])
                ->default('en_attente');
            $table->string('reference_transaction')->nullable();
            $table->string('preuve_paiement_path')->nullable();
            $table->timestamp('expires_at');
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamps();

            $table->index(['statut', 'expires_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('commandes');
    }
};