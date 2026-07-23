<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('commande_lignes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('commande_id')->constrained('commandes')->cascadeOnDelete();
            $table->foreignId('variante_id')->constrained('variantes');
            $table->unsignedInteger('quantite');
            // Prix figé au moment de la commande (le prix de la variante peut changer ensuite).
            $table->decimal('prix_unitaire', 10, 2);
            $table->decimal('montant_ligne', 10, 2);
            // Libellé figé, ex: "T-shirt col rond — Rouge / M", pour garder un historique
            // lisible même si le produit ou la variante est supprimé ou renommé plus tard.
            $table->string('libelle_produit');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('commande_lignes');
    }
};